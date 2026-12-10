import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus as PrismaContentStatus, Prisma } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLeadsEstimateDto } from './dto/create-leads-estimate.dto';
import { QueryLeadsEstimateDto } from './dto/query-leads-estimate.dto';
import { UpdateLeadsEstimateDto } from './dto/update-leads-estimate.dto';

@Injectable()
export class LeadsEstimateService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateLeadsEstimateDto) {
    return this.prisma.leadsEstimate.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        projectType: dto.projectType,
        message: dto.message,
      },
    });
  }

  async findAll(
    query: QueryLeadsEstimateDto,
  ): Promise<PaginatedResult<Prisma.LeadsEstimateGetPayload<object>>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.LeadsEstimateWhereInput = {};

    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    const projectType = query.projectType?.trim();
    if (projectType) {
      where.projectType = { contains: projectType, mode: 'insensitive' };
    }

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { projectType: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.LeadsEstimateOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.leadsEstimate.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.leadsEstimate.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string) {
    const leadsEstimate = await this.prisma.leadsEstimate.findFirst({
      where: { id, deletedAt: null },
    });
    if (!leadsEstimate) {
      throw new NotFoundException('Estimate lead not found');
    }
    return leadsEstimate;
  }

  async update(id: string, dto: UpdateLeadsEstimateDto) {
    await this.findOne(id);
    const data: Prisma.LeadsEstimateUpdateInput = {};

    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.email !== undefined) data.email = dto.email.toLowerCase();
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.projectType !== undefined) data.projectType = dto.projectType;
    if (dto.message !== undefined) data.message = dto.message;
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    return this.prisma.leadsEstimate.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.leadsEstimate.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.leadsEstimate.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException('Deleted estimate lead not found');
    }

    return this.prisma.leadsEstimate.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
