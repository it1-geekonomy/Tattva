import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  Blog as PrismaBlog,
  BlogContentBlock as PrismaBlogContentBlock,
  ContentStatus as PrismaContentStatus,
  Prisma,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBlogBlockDto } from './dto/create-blog-block.dto';
import { CreateBlogDto } from './dto/create-blog.dto';
import { PublicBlogQueryDto } from './dto/public-blog-query.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogBlockDto } from './dto/update-blog-block.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

const BLOG_CDN_FOLDER = 'blogs';
const BLOCK_CDN_FOLDER = 'blogs/blocks';
const BLOG_IMAGE_FIELDS = [
  ['cardImage', 'cardImageUrl'],
  ['heroImage', 'heroImageUrl'],
] as const;

type BlogImageUrlField = (typeof BLOG_IMAGE_FIELDS)[number][1];
type UploadedBlogImages = Partial<Record<BlogImageUrlField, string>>;

export interface BlogUploadFiles {
  cardImage?: CdnFile[];
  heroImage?: CdnFile[];
  blockImages?: Map<number, CdnFile>;
}

const CATEGORY_SELECT = { select: { id: true, name: true } } as const;
const RELATED_BLOGS_LIMIT = 5;
const PUBLISHED_BLOG_CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  categoryId: true,
  blogDate: true,
  readTimeMinutes: true,
  shortDescription: true,
  cardImageUrl: true,
  category: CATEGORY_SELECT,
} as const;

@Injectable()
export class BlogsService {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateBlogDto,
    files?: BlogUploadFiles,
  ): Promise<PrismaBlog> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    await this.ensureActiveCategory(dto.categoryId);
    const slug = this.resolveSlug(dto.slug, dto.title);
    const blocks = dto.blocks ?? [];

    const seenOrders = new Set<number>();
    for (let index = 0; index < blocks.length; index++) {
      const block = blocks[index];
      const order = block.displayOrder ?? index + 1;
      if (seenOrders.has(order)) {
        throw new ConflictException(
          `Duplicate displayOrder ${order} in content blocks.`,
        );
      }
      seenOrders.add(order);
      if (block.imageCaption?.trim() && !files.blockImages?.get(index)) {
        throw new BadRequestException(
          'imageCaption cannot be set without an uploaded block image.',
        );
      }
    }

    const uploadedBlockUrls = new Map<number, string>();
    try {
      for (const [index, blockFile] of files.blockImages?.entries() ?? []) {
        if (index >= 0 && index < blocks.length) {
          const url = await this.cdnService.upload(
            blockFile,
            BLOCK_CDN_FOLDER,
            'image',
          );
          uploadedBlockUrls.set(index, url);
        }
      }

      const { result } = await this.withUploadedImages(files, async (urls) => {
        try {
          return await this.prisma.blog.create({
            data: {
              title: dto.title.trim(),
              slug,
              categoryId: dto.categoryId,
              blogDate: new Date(dto.blogDate),
              readTimeMinutes: dto.readTimeMinutes ?? null,
              shortDescription: dto.shortDescription?.trim() || null,
              introContent: dto.introContent.trim(),
              cardImageUrl: urls.cardImageUrl!,
              heroImageUrl: urls.heroImageUrl ?? null,
              status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
            ...(blocks.length > 0 && {
              contentBlocks: {
                create: blocks.map((block, index) => ({
                  heading: block.heading.trim(),
                  shortDescription: block.shortDescription?.trim() || null,
                  imageUrl: uploadedBlockUrls.get(index) ?? null,
                  imageCaption: block.imageCaption?.trim() || null,
                  content: block.content.trim(),
                  displayOrder: block.displayOrder ?? index + 1,
                })),
              },
            }),
          },
          include: {
            category: CATEGORY_SELECT,
            ...(blocks.length > 0 && {
              contentBlocks: { orderBy: { displayOrder: 'asc' } },
            }),
          },
          });
        } catch (err) {
          this.rethrowMappedError(err, 'A blog with this slug already exists.');
          throw err;
        }
      });

      this.logger.log(`Created blog with ID ${result.id}`);
      return result;
    } catch (err) {
      await Promise.all(
        Array.from(uploadedBlockUrls.values()).map((url) =>
          this.cdnService.delete(url),
        ),
      );
      throw err;
    }
  }

  async findAllPublic(query: PublicBlogQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.BlogWhereInput = {
      status: PrismaContentStatus.published,
      deletedAt: null,
      category: { deletedAt: null },
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { shortDescription: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.blog.findMany({
        where,
        select: {
          id: true,
          slug: true,
          title: true,
          shortDescription: true,
          cardImageUrl: true,
          blogDate: true,
          readTimeMinutes: true,
          category: CATEGORY_SELECT,
        },
        orderBy: [{ blogDate: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blog.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  async findPublicBySlug(slug: string) {
    const blog = await this.prisma.blog.findFirst({
      where: {
        slug: slug.trim().toLowerCase(),
        status: PrismaContentStatus.published,
        deletedAt: null,
        category: { deletedAt: null },
      },
      include: {
        category: CATEGORY_SELECT,
        contentBlocks: { orderBy: { displayOrder: 'asc' } },
      },
    });
    if (!blog) {
      throw new NotFoundException(`Blog not found for slug "${slug}".`);
    }

    const relatedBlogs = await this.prisma.blog.findMany({
      where: {
        id: { not: blog.id },
        status: PrismaContentStatus.published,
        deletedAt: null,
        category: { deletedAt: null },
      },
      select: PUBLISHED_BLOG_CARD_SELECT,
      orderBy: [{ blogDate: 'desc' }, { createdAt: 'desc' }],
      take: RELATED_BLOGS_LIMIT,
    });

    return { ...blog, relatedBlogs };
  }

  async findAll(query: QueryBlogsDto): Promise<
    PaginatedResult<
      Pick<
        PrismaBlog,
        | 'id'
        | 'title'
        | 'slug'
        | 'categoryId'
        | 'blogDate'
        | 'status'
        | 'createdAt'
        | 'updatedAt'
        | 'deletedAt'
      > & {
        category: { id: string; name: string };
        _count: { contentBlocks: number };
      }
    >
  > {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.BlogWhereInput = {
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.onlyDeleted
        ? { deletedAt: { not: null } }
        : !query.includeDeleted && { deletedAt: null }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { shortDescription: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderBy: Prisma.BlogOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ blogDate: 'desc' }, { createdAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.blog.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          categoryId: true,
          category: CATEGORY_SELECT,
          blogDate: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
          _count: { select: { contentBlocks: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blog.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto): Promise<
    PaginatedResult<
      Pick<
        PrismaBlog,
        | 'id'
        | 'title'
        | 'slug'
        | 'categoryId'
        | 'blogDate'
        | 'status'
        | 'createdAt'
        | 'updatedAt'
        | 'deletedAt'
      > & {
        category: { id: string; name: string };
        _count: { contentBlocks: number };
      }
    >
  > {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaBlog> {
    const blog = await this.prisma.blog.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: CATEGORY_SELECT,
        contentBlocks: { orderBy: { displayOrder: 'asc' } },
      },
    });
    if (!blog) {
      throw new NotFoundException(`Blog not found for id "${id}".`);
    }
    return blog;
  }

  async update(
    id: string,
    dto: UpdateBlogDto,
    files?: BlogUploadFiles,
  ): Promise<PrismaBlog> {
    const existing = await this.findOne(id);
    if (dto.categoryId !== undefined) {
      await this.ensureActiveCategory(dto.categoryId);
    }

    const data: Prisma.BlogUpdateInput = {
      ...(dto.title !== undefined && { title: dto.title.trim() }),
      ...(dto.slug !== undefined && { slug: dto.slug.trim().toLowerCase() }),
      ...(dto.categoryId !== undefined && {
        category: { connect: { id: dto.categoryId } },
      }),
      ...(dto.blogDate !== undefined && { blogDate: new Date(dto.blogDate) }),
      ...(dto.readTimeMinutes !== undefined && {
        readTimeMinutes: dto.readTimeMinutes,
      }),
      ...(dto.shortDescription !== undefined && {
        shortDescription: dto.shortDescription.trim() || null,
      }),
      ...(dto.introContent !== undefined && {
        introContent: dto.introContent.trim(),
      }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
    };

    const { result: updated, uploaded } = await this.withUploadedImages(
      files,
      async (urls) => {
        try {
          return await this.prisma.blog.update({
            where: { id },
            data: { ...data, ...urls },
            include: { category: CATEGORY_SELECT },
          });
        } catch (err) {
          this.rethrowMappedError(err, 'A blog with this slug already exists.');
          throw err;
        }
      },
    );

    await Promise.all(
      BLOG_IMAGE_FIELDS.filter(
        ([, urlKey]) =>
          uploaded[urlKey] && existing[urlKey] !== updated[urlKey],
      ).map(([, urlKey]) => this.cdnService.delete(existing[urlKey])),
    );

    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.blog.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted blog with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaBlog> {
    const existing = await this.prisma.blog.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(`Deleted blog not found for id "${id}".`);
    }

    const restored = await this.prisma.blog.update({
      where: { id },
      data: { deletedAt: null },
      include: { category: CATEGORY_SELECT },
    });
    this.logger.log(`Restored blog with ID ${id}`);
    return restored;
  }

  async addBlock(
    blogId: string,
    dto: CreateBlogBlockDto,
    file?: CdnFile,
  ): Promise<PrismaBlogContentBlock> {
    await this.findOne(blogId);
    const caption = dto.imageCaption?.trim() || null;
    if (caption && !file) {
      throw new BadRequestException(
        'imageCaption requires an image file to be uploaded.',
      );
    }

    const imageUrl = file
      ? await this.cdnService.upload(file, BLOCK_CDN_FOLDER, 'image')
      : null;

    try {
      return await this.prisma.blogContentBlock.create({
        data: {
          blogId,
          heading: dto.heading.trim(),
          shortDescription: dto.shortDescription?.trim() || null,
          imageUrl,
          imageCaption: caption,
          content: dto.content.trim(),
          displayOrder: dto.displayOrder ?? 1,
        },
      });
    } catch (err) {
      await this.cdnService.delete(imageUrl);
      this.rethrowMappedError(
        err,
        'A content block with this displayOrder already exists for this blog.',
      );
      throw err;
    }
  }

  async updateBlock(
    blogId: string,
    blockId: string,
    dto: UpdateBlogBlockDto,
    file?: CdnFile,
  ): Promise<PrismaBlogContentBlock> {
    await this.findOne(blogId);
    const existing = await this.findBlock(blogId, blockId);
    const nextCaption =
      dto.imageCaption !== undefined
        ? dto.imageCaption.trim() || null
        : existing.imageCaption;

    if (nextCaption && !file && !existing.imageUrl) {
      throw new BadRequestException(
        'imageCaption requires an image to be uploaded.',
      );
    }

    let uploadedUrl: string | undefined;
    let updated: PrismaBlogContentBlock;
    try {
      if (file) {
        uploadedUrl = await this.cdnService.upload(
          file,
          BLOCK_CDN_FOLDER,
          'image',
        );
      }

      updated = await this.prisma.blogContentBlock.update({
        where: { id: blockId },
        data: {
          ...(dto.heading !== undefined && { heading: dto.heading.trim() }),
          ...(dto.shortDescription !== undefined && {
            shortDescription: dto.shortDescription.trim() || null,
          }),
          ...(dto.imageCaption !== undefined && { imageCaption: nextCaption }),
          ...(dto.content !== undefined && { content: dto.content.trim() }),
          ...(dto.displayOrder !== undefined && {
            displayOrder: dto.displayOrder,
          }),
          ...(uploadedUrl !== undefined && { imageUrl: uploadedUrl }),
        },
      });
    } catch (err) {
      await this.cdnService.delete(uploadedUrl);
      this.rethrowMappedError(
        err,
        'A content block with this displayOrder already exists for this blog.',
      );
      throw err;
    }

    if (uploadedUrl && existing.imageUrl !== updated.imageUrl) {
      await this.cdnService.delete(existing.imageUrl);
    }

    return updated;
  }

  async removeBlock(blogId: string, blockId: string): Promise<void> {
    await this.findOne(blogId);
    const existing = await this.findBlock(blogId, blockId);
    await this.prisma.blogContentBlock.delete({ where: { id: blockId } });
    await this.cdnService.delete(existing.imageUrl);
  }

  private async ensureActiveCategory(categoryId: string): Promise<void> {
    const category = await this.prisma.blogCategory.findFirst({
      where: { id: categoryId, deletedAt: null },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundException(
        `Blog category not found for id "${categoryId}".`,
      );
    }
  }

  private async findBlock(
    blogId: string,
    blockId: string,
  ): Promise<PrismaBlogContentBlock> {
    const block = await this.prisma.blogContentBlock.findFirst({
      where: { id: blockId, blogId },
    });
    if (!block) {
      throw new NotFoundException(
        `Blog content block not found for id "${blockId}".`,
      );
    }
    return block;
  }

  private resolveSlug(slug: string | undefined, title: string): string {
    const resolved = (
      slug?.trim() ||
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    ).toLowerCase();

    if (!resolved) {
      throw new BadRequestException(
        'A valid slug is required when title has no alphanumeric characters.',
      );
    }
    return resolved;
  }

  private async withUploadedImages<T>(
    files: BlogUploadFiles | undefined,
    persist: (uploaded: UploadedBlogImages) => Promise<T>,
  ): Promise<{ result: T; uploaded: UploadedBlogImages }> {
    const uploaded: UploadedBlogImages = {};
    try {
      for (const [field, urlKey] of BLOG_IMAGE_FIELDS) {
        const file = files?.[field]?.[0];
        if (file) {
          uploaded[urlKey] = await this.cdnService.upload(
            file,
            BLOG_CDN_FOLDER,
            'image',
          );
        }
      }
      return { result: await persist(uploaded), uploaded };
    } catch (err) {
      await Promise.all(
        Object.values(uploaded).map((url) => this.cdnService.delete(url)),
      );
      throw err;
    }
  }

  private rethrowMappedError(error: unknown, conflictMessage: string): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(conflictMessage);
    }
  }
}
