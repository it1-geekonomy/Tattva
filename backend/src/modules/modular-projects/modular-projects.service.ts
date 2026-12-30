import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  ModularProject as PrismaModularProject,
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
import { CreateModularProjectDto } from './dto/create-modular-project.dto';
import { QueryModularProjectsDto } from './dto/query-modular-projects.dto';
import { UpdateModularProjectDto } from './dto/update-modular-project.dto';

const CDN_FOLDER = 'modular-projects';
const SPACE_CDN_FOLDER = 'modular-projects/spaces';

export interface ModularProjectUploadFiles {
  cardImage?: CdnFile[];
  detailsImage?: CdnFile[];
  galleryMainImage?: CdnFile[];
  galleryImages?: CdnFile[];
  spaceImages?: Map<number, CdnFile>;
}

@Injectable()
export class ModularProjectsService {
  private readonly logger = new Logger(ModularProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateModularProjectDto,
    files?: ModularProjectUploadFiles,
  ): Promise<PrismaModularProject> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    const slug = this.resolveSlug(dto.slug, dto.title);
    const spaces = dto.spaces ?? [];
    this.validateSpaceOrders(spaces);

    const cardUrl = await this.cdnService.upload(
      files.cardImage[0],
      CDN_FOLDER,
      'image',
    );
    let detailsUrl: string | null = null;
    let galleryMainUrl: string | null = null;
    const galleryUrls: string[] = [];
    const spaceUrls = new Map<number, string>();

    try {
      if (files.detailsImage?.[0]) {
        detailsUrl = await this.cdnService.upload(
          files.detailsImage[0],
          CDN_FOLDER,
          'image',
        );
      }
      if (files.galleryMainImage?.[0]) {
        galleryMainUrl = await this.cdnService.upload(
          files.galleryMainImage[0],
          `${CDN_FOLDER}/gallery`,
          'image',
        );
      }
      for (const f of files.galleryImages ?? []) {
        galleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }
      for (const [index, f] of files.spaceImages?.entries() ?? []) {
        if (index >= 0 && index < spaces.length) {
          spaceUrls.set(
            index,
            await this.cdnService.upload(f, SPACE_CDN_FOLDER, 'image'),
          );
        }
      }

      const created = await this.prisma.modularProject.create({
        data: {
          title: dto.title.trim(),
          slug,
          category: dto.category.trim(),
          description: dto.description.trim(),
          cardImageUrl: cardUrl,
          overviewEyebrow: dto.overviewEyebrow?.trim() || null,
          overviewHeading: dto.overviewHeading?.trim() || null,
          overviewParagraphs: (dto.overviewParagraphs ?? []).filter(Boolean),
          overviewFacts: (dto.overviewFacts ?? []).map((f) => ({
            label: f.label.trim(),
            value: f.value.trim(),
          })),
          galleryEyebrow: dto.galleryEyebrow?.trim() || null,
          galleryHeading: dto.galleryHeading?.trim() || null,
          galleryCaption: dto.galleryCaption?.trim() || null,
          galleryMainImageUrl: galleryMainUrl,
          galleryImages: galleryUrls,
          narrativeEyebrow: dto.narrativeEyebrow?.trim() || null,
          narrativeHeading: dto.narrativeHeading?.trim() || null,
          narrativeParagraphs: (dto.narrativeParagraphs ?? []).filter(Boolean),
          detailsEyebrow: dto.detailsEyebrow?.trim() || null,
          detailsHeading: dto.detailsHeading?.trim() || null,
          detailsParagraphs: (dto.detailsParagraphs ?? []).filter(Boolean),
          detailsImageUrl: detailsUrl,
          spacesEyebrow: dto.spacesEyebrow?.trim() || null,
          spacesHeading: dto.spacesHeading?.trim() || null,
          spacesFootnote: dto.spacesFootnote?.trim() || null,
          showOnHome: dto.showOnHome ?? false,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
          ...(spaces.length > 0 && {
            spaces: {
              create: spaces.map((s, idx) => ({
                title: s.title.trim(),
                description: s.description.trim(),
                imageUrl: spaceUrls.get(idx) ?? null,
                displayOrder: s.displayOrder ?? idx + 1,
              })),
            },
          }),
        },
        include: { spaces: { orderBy: { displayOrder: 'asc' } } },
      });
      this.logger.log(`Created modular project with ID ${created.id}`);
      return created;
    } catch (err) {
      await this.cleanupUrls([
        cardUrl,
        detailsUrl,
        galleryMainUrl,
        ...galleryUrls,
        ...Array.from(spaceUrls.values()),
      ]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async findAllPublic(category?: string) {
    return this.prisma.modularProject.findMany({
      where: {
        status: PrismaContentStatus.published,
        deletedAt: null,
        ...(category && { category }),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        cardImageUrl: true,
        category: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findHomePublic() {
    return this.prisma.modularProject.findMany({
      where: {
        status: PrismaContentStatus.published,
        showOnHome: true,
        deletedAt: null,
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        cardImageUrl: true,
        category: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findPublicBySlug(slug: string): Promise<PrismaModularProject> {
    const project = await this.prisma.modularProject.findFirst({
      where: { slug, status: PrismaContentStatus.published, deletedAt: null },
      include: { spaces: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!project) {
      throw new NotFoundException(`Modular project "${slug}" not found.`);
    }
    return project;
  }

  async findAll(
    query: QueryModularProjectsDto,
    onlyDeleted = false,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaModularProject,
        | 'id'
        | 'title'
        | 'slug'
        | 'category'
        | 'showOnHome'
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

    const where: Prisma.ModularProjectWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.category && { category: query.category }),
      ...(query.showOnHome !== undefined && { showOnHome: query.showOnHome }),
      ...(onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.modularProject.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          showOnHome: true,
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
      this.prisma.modularProject.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaModularProject,
        | 'id'
        | 'title'
        | 'slug'
        | 'category'
        | 'showOnHome'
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

  async findOne(id: string): Promise<PrismaModularProject> {
    const project = await this.prisma.modularProject.findFirst({
      where: { id, deletedAt: null },
      include: { spaces: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!project) {
      throw new NotFoundException(`Modular project not found for id "${id}".`);
    }
    return project;
  }

  async update(
    id: string,
    dto: UpdateModularProjectDto,
    files?: ModularProjectUploadFiles,
  ): Promise<PrismaModularProject> {
    const existing = await this.prisma.modularProject.findFirst({
      where: { id, deletedAt: null },
      include: { spaces: true },
    });
    if (!existing) {
      throw new NotFoundException(`Modular project not found for id "${id}".`);
    }

    const spaces = dto.spaces;
    if (spaces) {
      this.validateSpaceOrders(spaces);
    }

    const newCardUrl = files?.cardImage?.[0]
      ? await this.cdnService.upload(files.cardImage[0], CDN_FOLDER, 'image')
      : undefined;
    let newDetailsUrl: string | undefined;
    let newGalleryMainUrl: string | undefined;
    const newGalleryUrls: string[] = [];
    const newSpaceUrls = new Map<number, string>();

    try {
      if (files?.detailsImage?.[0]) {
        newDetailsUrl = await this.cdnService.upload(
          files.detailsImage[0],
          CDN_FOLDER,
          'image',
        );
      }
      if (files?.galleryMainImage?.[0]) {
        newGalleryMainUrl = await this.cdnService.upload(
          files.galleryMainImage[0],
          `${CDN_FOLDER}/gallery`,
          'image',
        );
      }
      for (const f of files?.galleryImages ?? []) {
        newGalleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }
      for (const [index, f] of files?.spaceImages?.entries() ?? []) {
        if (index >= 0 && index < (spaces?.length ?? 0)) {
          newSpaceUrls.set(
            index,
            await this.cdnService.upload(f, SPACE_CDN_FOLDER, 'image'),
          );
        }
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

      const updated = await this.prisma.modularProject.update({
        where: { id },
        data: {
          ...(dto.title !== undefined && { title: dto.title.trim() }),
          ...(slug !== undefined && { slug }),
          ...(dto.category !== undefined && { category: dto.category.trim() }),
          ...(dto.description !== undefined && {
            description: dto.description.trim(),
          }),
          ...(dto.overviewEyebrow !== undefined && {
            overviewEyebrow: dto.overviewEyebrow.trim() || null,
          }),
          ...(dto.overviewHeading !== undefined && {
            overviewHeading: dto.overviewHeading.trim() || null,
          }),
          ...(dto.overviewParagraphs !== undefined && {
            overviewParagraphs: dto.overviewParagraphs.filter(Boolean),
          }),
          ...(dto.overviewFacts !== undefined && {
            overviewFacts: dto.overviewFacts.map((f) => ({
              label: f.label.trim(),
              value: f.value.trim(),
            })),
          }),
          ...(dto.galleryEyebrow !== undefined && {
            galleryEyebrow: dto.galleryEyebrow.trim() || null,
          }),
          ...(dto.galleryHeading !== undefined && {
            galleryHeading: dto.galleryHeading.trim() || null,
          }),
          ...(dto.galleryCaption !== undefined && {
            galleryCaption: dto.galleryCaption.trim() || null,
          }),
          ...(dto.narrativeEyebrow !== undefined && {
            narrativeEyebrow: dto.narrativeEyebrow.trim() || null,
          }),
          ...(dto.narrativeHeading !== undefined && {
            narrativeHeading: dto.narrativeHeading.trim() || null,
          }),
          ...(dto.narrativeParagraphs !== undefined && {
            narrativeParagraphs: dto.narrativeParagraphs.filter(Boolean),
          }),
          ...(dto.detailsEyebrow !== undefined && {
            detailsEyebrow: dto.detailsEyebrow.trim() || null,
          }),
          ...(dto.detailsHeading !== undefined && {
            detailsHeading: dto.detailsHeading.trim() || null,
          }),
          ...(dto.detailsParagraphs !== undefined && {
            detailsParagraphs: dto.detailsParagraphs.filter(Boolean),
          }),
          ...(dto.spacesEyebrow !== undefined && {
            spacesEyebrow: dto.spacesEyebrow.trim() || null,
          }),
          ...(dto.spacesHeading !== undefined && {
            spacesHeading: dto.spacesHeading.trim() || null,
          }),
          ...(dto.spacesFootnote !== undefined && {
            spacesFootnote: dto.spacesFootnote.trim() || null,
          }),
          ...(dto.showOnHome !== undefined && { showOnHome: dto.showOnHome }),
          ...(dto.displayOrder !== undefined && {
            displayOrder: dto.displayOrder,
          }),
          ...(dto.status !== undefined && {
            status: dto.status as PrismaContentStatus,
          }),
          ...(newCardUrl && { cardImageUrl: newCardUrl }),
          ...(newDetailsUrl
            ? { detailsImageUrl: newDetailsUrl }
            : dto.removeDetailsImage
              ? { detailsImageUrl: null }
              : {}),
          ...(newGalleryMainUrl
            ? { galleryMainImageUrl: newGalleryMainUrl }
            : dto.removeGalleryMainImage
              ? { galleryMainImageUrl: null }
              : {}),
          ...(nextGallery !== undefined && { galleryImages: nextGallery }),
          ...(spaces !== undefined && {
            spaces: {
              deleteMany: {},
              create: spaces.map((s, idx) => ({
                title: s.title.trim(),
                description: s.description.trim(),
                imageUrl:
                  newSpaceUrls.get(idx) ?? s.existingImageUrl ?? null,
                displayOrder: s.displayOrder ?? idx + 1,
              })),
            },
          }),
        },
        include: { spaces: { orderBy: { displayOrder: 'asc' } } },
      });

      const oldToDelete: Array<string | null> = [];
      if (newCardUrl) oldToDelete.push(existing.cardImageUrl);
      if (newDetailsUrl || dto.removeDetailsImage) {
        oldToDelete.push(existing.detailsImageUrl);
      }
      if (newGalleryMainUrl || dto.removeGalleryMainImage) {
        oldToDelete.push(existing.galleryMainImageUrl);
      }
      if (nextGallery !== undefined) {
        const kept = new Set(nextGallery);
        prevGallery.forEach((u) => {
          if (!kept.has(u)) oldToDelete.push(u);
        });
      }
      if (spaces !== undefined) {
        const keptSpaces = new Set(
          updated.spaces.map((s) => s.imageUrl).filter(Boolean),
        );
        for (const oldSpace of existing.spaces) {
          if (oldSpace.imageUrl && !keptSpaces.has(oldSpace.imageUrl)) {
            oldToDelete.push(oldSpace.imageUrl);
          }
        }
      }
      await this.cleanupUrls(oldToDelete);
      return updated;
    } catch (err) {
      await this.cleanupUrls([
        newCardUrl,
        newDetailsUrl,
        newGalleryMainUrl,
        ...newGalleryUrls,
        ...Array.from(newSpaceUrls.values()),
      ]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.modularProject.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaModularProject> {
    const existing = await this.prisma.modularProject.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted modular project not found for id "${id}".`,
      );
    }
    return this.prisma.modularProject.update({
      where: { id },
      data: { deletedAt: null },
      include: { spaces: { orderBy: { displayOrder: 'asc' } } },
    });
  }

  private validateSpaceOrders(spaces: Array<{ displayOrder?: number }>): void {
    const seen = new Set<number>();
    for (let i = 0; i < spaces.length; i++) {
      const order = spaces[i].displayOrder ?? i + 1;
      if (seen.has(order)) {
        throw new ConflictException(
          `Duplicate displayOrder ${order} in project spaces.`,
        );
      }
      seen.add(order);
    }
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
        'A modular project with this slug already exists.',
      );
    }
  }
}
