import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Prisma,
  TeamOverview as PrismaTeamOverview,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTeamOverviewDto } from './dto/create-team-overview.dto';
import { QueryTeamOverviewDto } from './dto/query-team-overview.dto';
import { UpdateTeamOverviewDto } from './dto/update-team-overview.dto';

const CDN_FOLDER = 'team-overview';

@Injectable()
export class TeamOverviewService {
  private readonly logger = new Logger(TeamOverviewService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateTeamOverviewDto,
    file?: CdnFile,
  ): Promise<PrismaTeamOverview> {
    const groupImageUrl = file
      ? await this.cdnService.upload(file, CDN_FOLDER, 'image')
      : null;

    try {
      const saved = await this.prisma.teamOverview.create({
        data: {
          heading: dto.heading?.trim() || null,
          description: dto.description?.trim() || null,
          groupImageUrl,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
      this.logger.log(`Created team overview with ID ${saved.id}`);
      return saved;
    } catch (err) {
      await this.cdnService.delete(groupImageUrl);
      throw err;
    }
  }

  findPublic(): Promise<PrismaTeamOverview | null> {
    return this.prisma.teamOverview.findFirst({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ updatedAt: 'desc' }],
    });
  }

  async findAll(
    query: QueryTeamOverviewDto,
  ): Promise<PaginatedResult<PrismaTeamOverview>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.TeamOverviewWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.onlyDeleted
        ? { deletedAt: { not: null } }
        : !query.includeDeleted && { deletedAt: null }),
      ...(search && {
        OR: [
          { heading: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderBy: Prisma.TeamOverviewOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ updatedAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.teamOverview.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.teamOverview.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<PrismaTeamOverview>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaTeamOverview> {
    const overview = await this.prisma.teamOverview.findFirst({
      where: { id, deletedAt: null },
    });
    if (!overview) {
      throw new NotFoundException(`Team overview not found for id "${id}".`);
    }
    return overview;
  }

  async update(
    id: string,
    dto: UpdateTeamOverviewDto,
    file?: CdnFile,
  ): Promise<PrismaTeamOverview> {
    const existing = await this.findOne(id);
    const uploadedUrl = file
      ? await this.cdnService.upload(file, CDN_FOLDER, 'image')
      : undefined;

    const shouldRemoveImage = dto.removeImage === true && !uploadedUrl;

    const data: Prisma.TeamOverviewUpdateInput = {
      ...(dto.heading !== undefined && {
        heading: dto.heading.trim() || null,
      }),
      ...(dto.description !== undefined && {
        description: dto.description.trim() || null,
      }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
      ...(uploadedUrl !== undefined
        ? { groupImageUrl: uploadedUrl }
        : shouldRemoveImage
          ? { groupImageUrl: null }
          : {}),
    };

    let updated: PrismaTeamOverview;
    try {
      updated = await this.prisma.teamOverview.update({ where: { id }, data });
    } catch (err) {
      await this.cdnService.delete(uploadedUrl);
      throw err;
    }

    if (
      (uploadedUrl || shouldRemoveImage) &&
      existing.groupImageUrl !== updated.groupImageUrl
    ) {
      await this.cdnService.delete(existing.groupImageUrl);
      this.logger.log(`Updated group CDN image for team overview ID ${id}`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.teamOverview.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted team overview with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaTeamOverview> {
    const existing = await this.prisma.teamOverview.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted team overview not found for id "${id}".`,
      );
    }

    const restored = await this.prisma.teamOverview.update({
      where: { id },
      data: { deletedAt: null },
    });
    this.logger.log(`Restored team overview with ID ${id}`);
    return restored;
  }
}
