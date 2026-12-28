import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  PremiumProject as PrismaPremiumProject,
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
import { CreatePremiumProjectDto } from './dto/create-premium-project.dto';
import { QueryPremiumProjectsDto } from './dto/query-premium-projects.dto';
import { UpdatePremiumProjectDto } from './dto/update-premium-project.dto';

const CDN_FOLDER = 'premium-projects';

export interface PremiumProjectUploadFiles {
  cardImage?: CdnFile[];
  heroImages?: CdnFile[];
  galleryImages?: CdnFile[];
}

@Injectable()
export class PremiumProjectsService {
  private readonly logger = new Logger(PremiumProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreatePremiumProjectDto,
    files?: PremiumProjectUploadFiles,
  ): Promise<PrismaPremiumProject> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    const slug = this.resolveSlug(dto.slug, dto.title);
    const cardUrl = await this.cdnService.upload(
      files.cardImage[0],
      CDN_FOLDER,
      'image',
    );
    const heroUrls: string[] = [];
    const galleryUrls: string[] = [];

    try {
      for (const f of files.heroImages ?? []) {
        heroUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/hero`, 'image'),
        );
      }
      for (const f of files.galleryImages ?? []) {
        galleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }

      const created = await this.prisma.premiumProject.create({
        data: {
          title: dto.title.trim(),
          slug,
          category: dto.category.trim(),
          description: dto.description.trim(),
          area: dto.area?.trim() || null,
          year: dto.year?.trim() || null,
          location: dto.location?.trim() || null,
          service: dto.service?.trim() || null,
          cardImageUrl: cardUrl,
          heroImages: heroUrls,
          galleryImages: galleryUrls,
          paragraphs: (dto.paragraphs ?? []).filter(Boolean),
          showOnHome: dto.showOnHome ?? false,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
      this.logger.log(`Created premium project with ID ${created.id}`);
      return created;
    } catch (err) {
      await this.cleanupUrls([cardUrl, ...heroUrls, ...galleryUrls]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async findAllPublic(category?: string) {
    return this.prisma.premiumProject.findMany({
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
        area: true,
        year: true,
        location: true,
        category: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findHomePublic() {
    return this.prisma.premiumProject.findMany({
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
        area: true,
        year: true,
        location: true,
        category: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      take: 5,
    });
  }

  async findPublicBySlug(slug: string): Promise<PrismaPremiumProject> {
    const project = await this.prisma.premiumProject.findFirst({
      where: { slug, status: PrismaContentStatus.published, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException(`Premium project "${slug}" not found.`);
    }
    return project;
  }

  async findAll(
    query: QueryPremiumProjectsDto,
    onlyDeleted = false,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaPremiumProject,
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

    const where: Prisma.PremiumProjectWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.category && { category: query.category }),
      ...(query.showOnHome !== undefined && { showOnHome: query.showOnHome }),
      ...(onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.premiumProject.findMany({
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
      this.prisma.premiumProject.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaPremiumProject,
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

  async findOne(id: string): Promise<PrismaPremiumProject> {
    const project = await this.prisma.premiumProject.findFirst({
      where: { id, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException(`Premium project not found for id "${id}".`);
    }
    return project;
  }

  async update(
    id: string,
    dto: UpdatePremiumProjectDto,
    files?: PremiumProjectUploadFiles,
  ): Promise<PrismaPremiumProject> {
    const existing = await this.findOne(id);
    const newCardUrl = files?.cardImage?.[0]
      ? await this.cdnService.upload(files.cardImage[0], CDN_FOLDER, 'image')
      : undefined;
    const newHeroUrls: string[] = [];
    const newGalleryUrls: string[] = [];

    try {
      for (const f of files?.heroImages ?? []) {
        newHeroUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/hero`, 'image'),
        );
      }
      for (const f of files?.galleryImages ?? []) {
        newGalleryUrls.push(
          await this.cdnService.upload(f, `${CDN_FOLDER}/gallery`, 'image'),
        );
      }

      const prevHeroes = Array.isArray(existing.heroImages)
        ? (existing.heroImages as string[])
        : [];
      const prevGallery = Array.isArray(existing.galleryImages)
        ? (existing.galleryImages as string[])
        : [];

      const nextHeroes =
        dto.existingHeroImages !== undefined || newHeroUrls.length > 0
          ? [...(dto.existingHeroImages ?? prevHeroes), ...newHeroUrls]
          : undefined;
      const nextGallery =
        dto.existingGalleryImages !== undefined || newGalleryUrls.length > 0
          ? [...(dto.existingGalleryImages ?? prevGallery), ...newGalleryUrls]
          : undefined;

      const slug =
        dto.slug !== undefined
          ? this.resolveSlug(dto.slug, existing.title)
          : undefined;

      const updated = await this.prisma.premiumProject.update({
        where: { id },
        data: {
          ...(dto.title !== undefined && { title: dto.title.trim() }),
          ...(slug !== undefined && { slug }),
          ...(dto.category !== undefined && { category: dto.category.trim() }),
          ...(dto.description !== undefined && {
            description: dto.description.trim(),
          }),
          ...(dto.area !== undefined && { area: dto.area.trim() || null }),
          ...(dto.year !== undefined && { year: dto.year.trim() || null }),
          ...(dto.location !== undefined && {
            location: dto.location.trim() || null,
          }),
          ...(dto.service !== undefined && {
            service: dto.service.trim() || null,
          }),
          ...(dto.paragraphs !== undefined && {
            paragraphs: dto.paragraphs.filter(Boolean),
          }),
          ...(dto.showOnHome !== undefined && { showOnHome: dto.showOnHome }),
          ...(dto.displayOrder !== undefined && {
            displayOrder: dto.displayOrder,
          }),
          ...(dto.status !== undefined && {
            status: dto.status as PrismaContentStatus,
          }),
          ...(newCardUrl && { cardImageUrl: newCardUrl }),
          ...(nextHeroes !== undefined && { heroImages: nextHeroes }),
          ...(nextGallery !== undefined && { galleryImages: nextGallery }),
        },
      });

      const oldToDelete: string[] = [];
      if (newCardUrl) oldToDelete.push(existing.cardImageUrl);
      if (nextHeroes !== undefined) {
        const kept = new Set(nextHeroes);
        prevHeroes.forEach((u) => {
          if (!kept.has(u)) oldToDelete.push(u);
        });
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
      await this.cleanupUrls([newCardUrl, ...newHeroUrls, ...newGalleryUrls]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.premiumProject.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaPremiumProject> {
    const existing = await this.prisma.premiumProject.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted premium project not found for id "${id}".`,
      );
    }
    return this.prisma.premiumProject.update({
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
        'A premium project with this slug already exists.',
      );
    }
  }
}
