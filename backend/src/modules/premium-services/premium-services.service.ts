import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  PremiumService as PrismaPremiumService,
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
import { CreatePremiumServiceDto } from './dto/create-premium-service.dto';
import { QueryPremiumServicesDto } from './dto/query-premium-services.dto';
import { UpdatePremiumServiceDto } from './dto/update-premium-service.dto';

const CDN_FOLDER = 'premium-services';

export interface PremiumServiceUploadFiles {
  cardImage?: CdnFile[];
  iconImage?: CdnFile[];
  galleryImage1?: CdnFile[];
  galleryImage2?: CdnFile[];
}

const IMAGE_FIELD_MAP = [
  ['cardImage', 'cardImageUrl'],
  ['iconImage', 'iconUrl'],
  ['galleryImage1', 'galleryImage1Url'],
  ['galleryImage2', 'galleryImage2Url'],
] as const;

type ImageUrlKey = (typeof IMAGE_FIELD_MAP)[number][1];
type UploadedUrls = Partial<Record<ImageUrlKey, string>>;

@Injectable()
export class PremiumServicesService {
  private readonly logger = new Logger(PremiumServicesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreatePremiumServiceDto,
    files?: PremiumServiceUploadFiles,
  ): Promise<PrismaPremiumService> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    const slug = this.resolveSlug(dto.slug, dto.title);
    const urls = await this.uploadFiles(files);

    try {
      const created = await this.prisma.premiumService.create({
        data: {
          title: dto.title.trim(),
          slug,
          description: dto.description.trim(),
          cardImageUrl: urls.cardImageUrl!,
          iconUrl: urls.iconUrl ?? null,
          intro: dto.intro.trim(),
          galleryImage1Url: urls.galleryImage1Url ?? null,
          galleryImage2Url: urls.galleryImage2Url ?? null,
          approachEyebrow: dto.approachEyebrow?.trim() || null,
          approachHeading: dto.approachHeading?.trim() || null,
          approachBody: dto.approachBody?.trim() || null,
          includedEyebrow: dto.includedEyebrow?.trim() || null,
          includedHeading: dto.includedHeading?.trim() || null,
          includedBody: dto.includedBody?.trim() || null,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
      this.logger.log(`Created premium service with ID ${created.id}`);
      return created;
    } catch (err) {
      await this.cleanupUrls(Object.values(urls));
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async findAllPublic() {
    return this.prisma.premiumService.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        cardImageUrl: true,
        iconUrl: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findPublicBySlug(slug: string): Promise<PrismaPremiumService> {
    const service = await this.prisma.premiumService.findFirst({
      where: { slug, status: PrismaContentStatus.published, deletedAt: null },
    });
    if (!service) {
      throw new NotFoundException(`Premium service "${slug}" not found.`);
    }
    return service;
  }

  async findAll(
    query: QueryPremiumServicesDto,
    onlyDeleted = false,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaPremiumService,
        | 'id'
        | 'title'
        | 'slug'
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

    const where: Prisma.PremiumServiceWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.premiumService.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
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
      this.prisma.premiumService.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaPremiumService,
        | 'id'
        | 'title'
        | 'slug'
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

  async findOne(id: string): Promise<PrismaPremiumService> {
    const service = await this.prisma.premiumService.findFirst({
      where: { id, deletedAt: null },
    });
    if (!service) {
      throw new NotFoundException(`Premium service not found for id "${id}".`);
    }
    return service;
  }

  async update(
    id: string,
    dto: UpdatePremiumServiceDto,
    files?: PremiumServiceUploadFiles,
  ): Promise<PrismaPremiumService> {
    const existing = await this.findOne(id);
    const urls = await this.uploadFiles(files);

    const slug =
      dto.slug !== undefined ? this.resolveSlug(dto.slug, existing.title) : undefined;

    const data: Prisma.PremiumServiceUpdateInput = {
      ...(dto.title !== undefined && { title: dto.title.trim() }),
      ...(slug !== undefined && { slug }),
      ...(dto.description !== undefined && {
        description: dto.description.trim(),
      }),
      ...(dto.intro !== undefined && { intro: dto.intro.trim() }),
      ...(dto.approachEyebrow !== undefined && {
        approachEyebrow: dto.approachEyebrow.trim() || null,
      }),
      ...(dto.approachHeading !== undefined && {
        approachHeading: dto.approachHeading.trim() || null,
      }),
      ...(dto.approachBody !== undefined && {
        approachBody: dto.approachBody.trim() || null,
      }),
      ...(dto.includedEyebrow !== undefined && {
        includedEyebrow: dto.includedEyebrow.trim() || null,
      }),
      ...(dto.includedHeading !== undefined && {
        includedHeading: dto.includedHeading.trim() || null,
      }),
      ...(dto.includedBody !== undefined && {
        includedBody: dto.includedBody.trim() || null,
      }),
      ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
      ...(urls.cardImageUrl && { cardImageUrl: urls.cardImageUrl }),
      ...(urls.iconUrl
        ? { iconUrl: urls.iconUrl }
        : dto.removeIconImage
          ? { iconUrl: null }
          : {}),
      ...(urls.galleryImage1Url
        ? { galleryImage1Url: urls.galleryImage1Url }
        : dto.removeGalleryImage1
          ? { galleryImage1Url: null }
          : {}),
      ...(urls.galleryImage2Url
        ? { galleryImage2Url: urls.galleryImage2Url }
        : dto.removeGalleryImage2
          ? { galleryImage2Url: null }
          : {}),
    };

    try {
      const updated = await this.prisma.premiumService.update({
        where: { id },
        data,
      });
      const oldToDelete: Array<string | null> = [];
      if (urls.cardImageUrl) oldToDelete.push(existing.cardImageUrl);
      if (urls.iconUrl || dto.removeIconImage) oldToDelete.push(existing.iconUrl);
      if (urls.galleryImage1Url || dto.removeGalleryImage1) {
        oldToDelete.push(existing.galleryImage1Url);
      }
      if (urls.galleryImage2Url || dto.removeGalleryImage2) {
        oldToDelete.push(existing.galleryImage2Url);
      }
      await this.cleanupUrls(oldToDelete);
      return updated;
    } catch (err) {
      await this.cleanupUrls(Object.values(urls));
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.premiumService.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaPremiumService> {
    const existing = await this.prisma.premiumService.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted premium service not found for id "${id}".`,
      );
    }
    return this.prisma.premiumService.update({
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

  private async uploadFiles(
    files?: PremiumServiceUploadFiles,
  ): Promise<UploadedUrls> {
    const urls: UploadedUrls = {};
    try {
      for (const [field, urlKey] of IMAGE_FIELD_MAP) {
        const file = files?.[field]?.[0];
        if (file) {
          urls[urlKey] = await this.cdnService.upload(file, CDN_FOLDER, 'image');
        }
      }
      return urls;
    } catch (err) {
      await this.cleanupUrls(Object.values(urls));
      throw err;
    }
  }

  private async cleanupUrls(urls: Array<string | null | undefined>) {
    await Promise.all(
      urls.filter((u): u is string => Boolean(u)).map((u) => this.cdnService.delete(u)),
    );
  }

  private rethrowMappedError(err: unknown) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      throw new ConflictException('A premium service with this slug already exists.');
    }
  }
}
