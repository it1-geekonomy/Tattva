import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  HomeStatType as PrismaHomeStatType,
  Prisma,
} from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { HomeStatType } from '../../common/enums/home-stat-type.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHomeStatDto } from './dto/create-home-stat.dto';
import { QueryHomeStatsDto } from './dto/query-home-stats.dto';
import { UpdateHomeStatDto } from './dto/update-home-stat.dto';

const MAX_HOME_STATS = 5;

@Injectable()
export class HomeStatsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureUnderLimit(type: PrismaHomeStatType) {
    const activeCount = await this.prisma.homeStat.count({
      where: { type, deletedAt: null },
    });
    if (activeCount >= MAX_HOME_STATS) {
      throw new BadRequestException(
        `Maximum of ${MAX_HOME_STATS} ${type} stats allowed. Delete an existing stat before adding or restoring another.`,
      );
    }
  }

  async create(dto: CreateHomeStatDto) {
    const type = (dto.type ?? HomeStatType.HOME) as PrismaHomeStatType;
    await this.ensureUnderLimit(type);

    return this.prisma.homeStat.create({
      data: {
        type,
        statValue: dto.statValue.trim(),
        label: dto.label.trim(),
        description: dto.description?.trim(),
        displayOrder: dto.displayOrder ?? 1,
        status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
      },
    });
  }

  async findAll(query: QueryHomeStatsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where: Prisma.HomeStatWhereInput = {
      ...(query.type && { type: query.type as PrismaHomeStatType }),
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.onlyDeleted
        ? { deletedAt: { not: null } }
        : !query.includeDeleted && { deletedAt: null }),
      ...(search && {
        OR: [
          { label: { contains: search, mode: 'insensitive' } },
          { statValue: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderBy: Prisma.HomeStatOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.homeStat.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.homeStat.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: QueryHomeStatsDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  findPublic(type?: HomeStatType) {
    const where: Prisma.HomeStatWhereInput = {
      deletedAt: null,
      status: PrismaContentStatus.published,
      ...(type && { type: type as PrismaHomeStatType }),
    };

    return this.prisma.homeStat.findMany({
      where,
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      ...(type && { take: MAX_HOME_STATS }),
    });
  }

  async findOne(id: string) {
    const stat = await this.prisma.homeStat.findFirst({
      where: { id, deletedAt: null },
    });
    if (!stat) {
      throw new NotFoundException('Home stat not found');
    }
    return stat;
  }

  async update(id: string, dto: UpdateHomeStatDto) {
    const existing = await this.findOne(id);
    if (
      dto.type !== undefined &&
      dto.type !== (existing.type as HomeStatType)
    ) {
      await this.ensureUnderLimit(dto.type as PrismaHomeStatType);
    }

    const data: Prisma.HomeStatUpdateInput = {
      ...(dto.type !== undefined && { type: dto.type as PrismaHomeStatType }),
      ...(dto.statValue !== undefined && { statValue: dto.statValue.trim() }),
      ...(dto.label !== undefined && { label: dto.label.trim() }),
      ...(dto.description !== undefined && {
        description: dto.description.trim(),
      }),
      ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
    };

    return this.prisma.homeStat.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.homeStat.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.homeStat.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Home stat not found');
    }
    if (!existing.deletedAt) {
      throw new BadRequestException('Home stat is not deleted');
    }

    await this.ensureUnderLimit(existing.type);

    return this.prisma.homeStat.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
