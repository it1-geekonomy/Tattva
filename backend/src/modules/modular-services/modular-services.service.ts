import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  ModularService as PrismaModularService,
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
import { CreateModularServiceDto } from './dto/create-modular-service.dto';
import { QueryModularServicesDto } from './dto/query-modular-services.dto';
import { UpdateModularServiceDto } from './dto/update-modular-service.dto';

const CDN_FOLDER = 'modular-services';
const LAYOUT_CDN_FOLDER = 'modular-services/layouts';

export interface ModularServiceUploadFiles {
  cardImage?: CdnFile[];
  bannerImage?: CdnFile[];
  designDetailsImage?: CdnFile[];
  layoutImages?: Map<number, CdnFile>;
}

const IMAGE_FIELD_MAP = [
  ['cardImage', 'cardImageUrl'],
  ['bannerImage', 'bannerImageUrl'],
  ['designDetailsImage', 'designDetailsImageUrl'],
] as const;

type ImageUrlKey = (typeof IMAGE_FIELD_MAP)[number][1];
type UploadedUrls = Partial<Record<ImageUrlKey, string>>;

@Injectable()
export class ModularServicesService {
  private readonly logger = new Logger(ModularServicesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateModularServiceDto,
    files?: ModularServiceUploadFiles,
  ): Promise<PrismaModularService> {
    if (!files?.cardImage?.[0]) {
      throw new BadRequestException('Card image file is required.');
    }

    const slug = this.resolveSlug(dto.slug, dto.title);
    const layouts = dto.layouts ?? [];
    this.validateLayoutOrders(layouts);

    const urls = await this.uploadMainFiles(files);
    const layoutUrls = await this.uploadLayoutFiles(
      files?.layoutImages,
      layouts.length,
    );

    try {
      const created = await this.prisma.modularService.create({
        data: {
          title: dto.title.trim(),
          slug,
          description: dto.description.trim(),
          cardImageUrl: urls.cardImageUrl!,
          bannerImageUrl: urls.bannerImageUrl ?? null,
          bannerTitle: dto.bannerTitle?.trim() || null,
          introEyebrow: dto.introEyebrow?.trim() || null,
          introHeadingLines: (dto.introHeadingLines ?? []).filter(Boolean),
          introParagraphs: (dto.introParagraphs ?? []).filter(Boolean),
          layoutsEyebrow: dto.layoutsEyebrow?.trim() || null,
          layoutsHeading: dto.layoutsHeading?.trim() || null,
          layoutsDescription: dto.layoutsDescription?.trim() || null,
          designDetailsEyebrow: dto.designDetailsEyebrow?.trim() || null,
          designDetailsHeading: dto.designDetailsHeading?.trim() || null,
          designDetailsImageUrl: urls.designDetailsImageUrl ?? null,
          designDetails: (dto.designDetails ?? []).map((item) => ({
            title: item.title.trim(),
            description: item.description.trim(),
          })),
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
          ...(layouts.length > 0 && {
            layouts: {
              create: layouts.map((layout, index) => ({
                number: layout.number.trim(),
                title: layout.title.trim(),
                description: layout.description.trim(),
                imageUrl: layoutUrls.get(index) ?? null,
                displayOrder: layout.displayOrder ?? index + 1,
              })),
            },
          }),
        },
        include: { layouts: { orderBy: { displayOrder: 'asc' } } },
      });
      this.logger.log(`Created modular service with ID ${created.id}`);
      return created;
    } catch (err) {
      await this.cleanupUrls([
        ...Object.values(urls),
        ...Array.from(layoutUrls.values()),
      ]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async findAllPublic() {
    return this.prisma.modularService.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        cardImageUrl: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findPublicBySlug(slug: string): Promise<PrismaModularService> {
    const service = await this.prisma.modularService.findFirst({
      where: { slug, status: PrismaContentStatus.published, deletedAt: null },
      include: { layouts: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!service) {
      throw new NotFoundException(`Modular service "${slug}" not found.`);
    }
    return service;
  }

  async findAll(
    query: QueryModularServicesDto,
    onlyDeleted = false,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaModularService,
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

    const where: Prisma.ModularServiceWhereInput = {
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
      this.prisma.modularService.findMany({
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
      this.prisma.modularService.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<
    PaginatedResult<
      Pick<
        PrismaModularService,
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

  async findOne(id: string): Promise<PrismaModularService> {
    const service = await this.prisma.modularService.findFirst({
      where: { id, deletedAt: null },
      include: { layouts: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!service) {
      throw new NotFoundException(`Modular service not found for id "${id}".`);
    }
    return service;
  }

  async update(
    id: string,
    dto: UpdateModularServiceDto,
    files?: ModularServiceUploadFiles,
  ): Promise<PrismaModularService> {
    const existing = await this.prisma.modularService.findFirst({
      where: { id, deletedAt: null },
      include: { layouts: true },
    });
    if (!existing) {
      throw new NotFoundException(`Modular service not found for id "${id}".`);
    }

    const layouts = dto.layouts;
    if (layouts) {
      this.validateLayoutOrders(layouts);
    }

    const urls = await this.uploadMainFiles(files);
    const layoutUrls = await this.uploadLayoutFiles(
      files?.layoutImages,
      layouts?.length ?? 0,
    );

    const slug =
      dto.slug !== undefined ? this.resolveSlug(dto.slug, existing.title) : undefined;

    const data: Prisma.ModularServiceUpdateInput = {
      ...(dto.title !== undefined && { title: dto.title.trim() }),
      ...(slug !== undefined && { slug }),
      ...(dto.description !== undefined && {
        description: dto.description.trim(),
      }),
      ...(dto.bannerTitle !== undefined && {
        bannerTitle: dto.bannerTitle.trim() || null,
      }),
      ...(dto.introEyebrow !== undefined && {
        introEyebrow: dto.introEyebrow.trim() || null,
      }),
      ...(dto.introHeadingLines !== undefined && {
        introHeadingLines: dto.introHeadingLines.filter(Boolean),
      }),
      ...(dto.introParagraphs !== undefined && {
        introParagraphs: dto.introParagraphs.filter(Boolean),
      }),
      ...(dto.layoutsEyebrow !== undefined && {
        layoutsEyebrow: dto.layoutsEyebrow.trim() || null,
      }),
      ...(dto.layoutsHeading !== undefined && {
        layoutsHeading: dto.layoutsHeading.trim() || null,
      }),
      ...(dto.layoutsDescription !== undefined && {
        layoutsDescription: dto.layoutsDescription.trim() || null,
      }),
      ...(dto.designDetailsEyebrow !== undefined && {
        designDetailsEyebrow: dto.designDetailsEyebrow.trim() || null,
      }),
      ...(dto.designDetailsHeading !== undefined && {
        designDetailsHeading: dto.designDetailsHeading.trim() || null,
      }),
      ...(dto.designDetails !== undefined && {
        designDetails: dto.designDetails.map((item) => ({
          title: item.title.trim(),
          description: item.description.trim(),
        })),
      }),
      ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
      ...(urls.cardImageUrl && { cardImageUrl: urls.cardImageUrl }),
      ...(urls.bannerImageUrl
        ? { bannerImageUrl: urls.bannerImageUrl }
        : dto.removeBannerImage
          ? { bannerImageUrl: null }
          : {}),
      ...(urls.designDetailsImageUrl
        ? { designDetailsImageUrl: urls.designDetailsImageUrl }
        : dto.removeDesignDetailsImage
          ? { designDetailsImageUrl: null }
          : {}),
      ...(layouts !== undefined && {
        layouts: {
          deleteMany: {},
          create: layouts.map((layout, index) => ({
            number: layout.number.trim(),
            title: layout.title.trim(),
            description: layout.description.trim(),
            imageUrl:
              layoutUrls.get(index) ?? layout.existingImageUrl ?? null,
            displayOrder: layout.displayOrder ?? index + 1,
          })),
        },
      }),
    };

    try {
      const updated = await this.prisma.modularService.update({
        where: { id },
        data,
        include: { layouts: { orderBy: { displayOrder: 'asc' } } },
      });

      const oldToDelete: Array<string | null> = [];
      if (urls.cardImageUrl) oldToDelete.push(existing.cardImageUrl);
      if (urls.bannerImageUrl || dto.removeBannerImage) {
        oldToDelete.push(existing.bannerImageUrl);
      }
      if (urls.designDetailsImageUrl || dto.removeDesignDetailsImage) {
        oldToDelete.push(existing.designDetailsImageUrl);
      }
      if (layouts !== undefined) {
        const retained = new Set(
          updated.layouts.map((l) => l.imageUrl).filter(Boolean),
        );
        for (const oldLayout of existing.layouts) {
          if (oldLayout.imageUrl && !retained.has(oldLayout.imageUrl)) {
            oldToDelete.push(oldLayout.imageUrl);
          }
        }
      }
      await this.cleanupUrls(oldToDelete);
      return updated;
    } catch (err) {
      await this.cleanupUrls([
        ...Object.values(urls),
        ...Array.from(layoutUrls.values()),
      ]);
      this.rethrowMappedError(err);
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.modularService.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaModularService> {
    const existing = await this.prisma.modularService.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted modular service not found for id "${id}".`,
      );
    }
    return this.prisma.modularService.update({
      where: { id },
      data: { deletedAt: null },
      include: { layouts: { orderBy: { displayOrder: 'asc' } } },
    });
  }

  private validateLayoutOrders(
    layouts: Array<{ displayOrder?: number }>,
  ): void {
    const seen = new Set<number>();
    for (let i = 0; i < layouts.length; i++) {
      const order = layouts[i].displayOrder ?? i + 1;
      if (seen.has(order)) {
        throw new ConflictException(
          `Duplicate displayOrder ${order} in service layouts.`,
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

  private async uploadMainFiles(
    files?: ModularServiceUploadFiles,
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

  private async uploadLayoutFiles(
    layoutImages: Map<number, CdnFile> | undefined,
    layoutCount: number,
  ): Promise<Map<number, string>> {
    const uploaded = new Map<number, string>();
    if (!layoutImages) return uploaded;
    try {
      for (const [index, file] of layoutImages.entries()) {
        if (index >= 0 && index < layoutCount) {
          const url = await this.cdnService.upload(
            file,
            LAYOUT_CDN_FOLDER,
            'image',
          );
          uploaded.set(index, url);
        }
      }
      return uploaded;
    } catch (err) {
      await this.cleanupUrls(Array.from(uploaded.values()));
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
      throw new ConflictException('A modular service with this slug already exists.');
    }
  }
}
