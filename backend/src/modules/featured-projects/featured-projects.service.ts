import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  FeaturedProject as PrismaFeaturedProject,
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
import { CreateFeaturedProjectDto } from './dto/create-featured-project.dto';
import { QueryFeaturedProjectsDto } from './dto/query-featured-projects.dto';
import { UpdateFeaturedProjectDto } from './dto/update-featured-project.dto';

const CDN_FOLDER = 'featured-projects';

export interface FeaturedProjectUploadFiles {
  cardImage?: CdnFile[];
  mainImage?: CdnFile[];
  galleryImages?: CdnFile[];
}

@Injectable()
export class FeaturedProjectsService {
  private readonly logger = new Logger(FeaturedProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateFeaturedProjectDto,
    files?: FeaturedProjectUploadFiles,
  ): Promise<PrismaFeaturedProject> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    const slug = this.resolveSlug(dto.slug, dto.title);
    const cardUrl = await this.cdnService.upload(
      files.cardImage[0],
      CDN_FOLDER,
      'image',
    );
    let mainUrl: string | null = null;
    const galleryUrls: string[] = [];

    try {
      if (files.mainImage?.[0]) {
        mainUrl = await this.cdnService.upload(
          files.mainImage[0],
          CDN_FOLDER,
          'image',
        );
      }
      for (const f of files.galleryImages ?? []) {
        galleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }

      const created = await this.prisma.featuredProject.create({
        data: {
          title: dto.title.trim(),
          slug,
          location: dto.location.trim(),
          cardImageUrl: cardUrl,
          overviewHeading: dto.overviewHeading?.trim() || null,
          overview: dto.overview?.trim() || null,
          projectType: dto.projectType?.trim() || null,
          builtUpArea: dto.builtUpArea?.trim() || null,
          year: dto.year?.trim() || null,
          scope: dto.scope?.trim() || null,
          mainImageUrl: mainUrl,
          galleryImages: galleryUrls,
          philosophyEyebrow: dto.philosophyEyebrow?.trim() || null,
          philosophyHeading: dto.philosophyHeading?.trim() || null,
          philosophyBody: (dto.philosophyBody ?? []).filter(Boolean),
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
      this.logger.log(`Created featured project with ID ${created.id}`);
      return created;
    } catch (err) {
      await this.cleanupUrls([cardUrl, mainUrl, ...galleryUrls]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async findAllPublic() {
    return this.prisma.featuredProject.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      select: {
        id: true,
        slug: true,
        title: true,
        location: true,
        cardImageUrl: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findPublicBySlug(slug: string): Promise<PrismaFeaturedProject> {
    const project = await this.prisma.featuredProject.findFirst({
      where: { slug, status: PrismaContentStatus.published, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException(`Featured project "${slug}" not found.`);
    }
    return project;
  }

  async findAll(
    query: QueryFeaturedProjectsDto,
    onlyDeleted = false,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaFeaturedProject,
        | 'id'
        | 'title'
        | 'slug'
        | 'location'
        | 'status'
        | 'displayOrder'
        | 'createdAt'
        | 'updatedAt'
        | 'deletedAt'
      >
    >
  > {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();

    const where: Prisma.FeaturedProjectWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.featuredProject.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          location: true,
          status: true,
          displayOrder: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
        orderBy: onlyDeleted
          ? [{ deletedAt: 'desc' }]
          : [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.featuredProject.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaFeaturedProject,
        | 'id'
        | 'title'
        | 'slug'
        | 'location'
        | 'status'
        | 'displayOrder'
        | 'createdAt'
        | 'updatedAt'
        | 'deletedAt'
      >
    >
  > {
    return this.findAll(query, true);
  }

  async findOne(id: string): Promise<PrismaFeaturedProject> {
    const project = await this.prisma.featuredProject.findFirst({
      where: { id, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException(`Featured project not found for id "${id}".`);
    }
    return project;
  }

  async update(
    id: string,
    dto: UpdateFeaturedProjectDto,
    files?: FeaturedProjectUploadFiles,
  ): Promise<PrismaFeaturedProject> {
    const existing = await this.findOne(id);
    const newCardUrl = files?.cardImage?.[0]
      ? await this.cdnService.upload(files.cardImage[0], CDN_FOLDER, 'image')
      : undefined;
    let newMainUrl: string | undefined;
    const newGalleryUrls: string[] = [];

    try {
      if (files?.mainImage?.[0]) {
        newMainUrl = await this.cdnService.upload(
          files.mainImage[0],
          CDN_FOLDER,
          'image',
        );
      }
      for (const f of files?.galleryImages ?? []) {
        newGalleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }

      const prevGallery = Array.isArray(existing.galleryImages)
        ? (existing.galleryImages as string[])
        : [];
      const nextGallery =
        dto.existingGalleryImages !== undefined || newGalleryUrls.length > 0
          ? [...(dto.existingGalleryImages ?? prevGallery), ...newGalleryUrls]
          : undefined;

      const slug =
        dto.slug !== undefined
          ? this.resolveSlug(dto.slug, existing.title)
          : undefined;

      const updated = await this.prisma.featuredProject.update({
        where: { id },
        data: {
          ...(dto.title !== undefined && { title: dto.title.trim() }),
          ...(slug !== undefined && { slug }),
          ...(dto.location !== undefined && { location: dto.location.trim() }),
          ...(dto.overviewHeading !== undefined && {
            overviewHeading: dto.overviewHeading.trim() || null,
          }),
          ...(dto.overview !== undefined && {
            overview: dto.overview.trim() || null,
          }),
          ...(dto.projectType !== undefined && {
            projectType: dto.projectType.trim() || null,
          }),
          ...(dto.builtUpArea !== undefined && {
            builtUpArea: dto.builtUpArea.trim() || null,
          }),
          ...(dto.year !== undefined && { year: dto.year.trim() || null }),
          ...(dto.scope !== undefined && { scope: dto.scope.trim() || null }),
          ...(dto.philosophyEyebrow !== undefined && {
            philosophyEyebrow: dto.philosophyEyebrow.trim() || null,
          }),
          ...(dto.philosophyHeading !== undefined && {
            philosophyHeading: dto.philosophyHeading.trim() || null,
          }),
          ...(dto.philosophyBody !== undefined && {
            philosophyBody: dto.philosophyBody.filter(Boolean),
          }),
          ...(dto.displayOrder !== undefined && {
            displayOrder: dto.displayOrder,
          }),
          ...(dto.status !== undefined && {
            status: dto.status as PrismaContentStatus,
          }),
          ...(newCardUrl && { cardImageUrl: newCardUrl }),
          ...(newMainUrl
            ? { mainImageUrl: newMainUrl }
            : dto.removeMainImage
              ? { mainImageUrl: null }
              : {}),
          ...(nextGallery !== undefined && { galleryImages: nextGallery }),
        },
      });

      const oldToDelete: Array<string | null> = [];
      if (newCardUrl) oldToDelete.push(existing.cardImageUrl);
      if (newMainUrl || dto.removeMainImage) {
        oldToDelete.push(existing.mainImageUrl);
      }
      if (nextGallery !== undefined) {
        const kept = new Set(nextGallery);
        prevGallery.forEach((u) => {
          if (!kept.has(u)) oldToDelete.push(u);
        });
      }
      await this.cleanupUrls(oldToDelete);
      return updated;
    } catch (err) {
      await this.cleanupUrls([newCardUrl, newMainUrl, ...newGalleryUrls]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.featuredProject.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaFeaturedProject> {
    const existing = await this.prisma.featuredProject.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted featured project not found for id "${id}".`,
      );
    }
    return this.prisma.featuredProject.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  private resolveSlug(rawSlug: string | undefined, title: string): string {
    const source = rawSlug?.trim() || title;
    const slug = source
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!slug) {
      throw new BadRequestException('A valid slug or title is required.');
    }
    return slug;
  }

  private async cleanupUrls(urls: Array<string | null | undefined>) {
    await Promise.all(
      urls
        .filter((u): u is string => Boolean(u))
        .map((u) => this.cdnService.delete(u)),
    );
  }

  private rethrowMappedError(err: unknown) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      throw new ConflictException(
        'A featured project with this slug already exists.',
      );
    }
  }
}
