import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Faq as PrismaFaq,
  Prisma,
  SiteType as PrismaSiteType,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { SiteType } from '../../common/enums/site-type.enum';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { QueryFaqDto } from './dto/query-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';

@Injectable()
export class FaqsService {
  private readonly logger = new Logger(FaqsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFaqDto): Promise<PrismaFaq[]> {
    const status = (dto.status ?? 'draft') as PrismaContentStatus;
    const siteType = dto.siteType as PrismaSiteType;

    const saved = await this.prisma.$transaction(
      dto.items.map((item, idx) =>
        this.prisma.faq.create({
          data: {
            siteType,
            question: item.question,
            answer: item.answer,
            displayOrder: item.displayOrder ?? idx + 1,
            status,
          },
        }),
      ),
    );
    this.logger.log(`Created ${saved.length} FAQ(s) for siteType=${siteType}`);
    return saved;
  }

  findAllPublic(siteType?: SiteType) {
    const where: Prisma.FaqWhereInput = {
      status: PrismaContentStatus.published,
      deletedAt: null,
    };

    if (siteType) {
      where.siteType = siteType as PrismaSiteType;
    }

    return this.prisma.faq.findMany({
      where,
      select: {
        id: true,
        question: true,
        answer: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAll(query: QueryFaqDto): Promise<PaginatedResult<PrismaFaq>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.FaqWhereInput = {};
    if (query.siteType) {
      where.siteType = query.siteType as PrismaSiteType;
    }
    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }
    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { question: { contains: search, mode: 'insensitive' } },
        { answer: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.FaqOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.faq.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.faq.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto): Promise<PaginatedResult<PrismaFaq>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaFaq> {
    const faq = await this.prisma.faq.findFirst({
      where: { id, deletedAt: null },
    });
    if (!faq) {
      throw new NotFoundException(
        `FAQ not found for id "${id}". Check the id and try again.`,
      );
    }
    return faq;
  }

  async update(id: string, dto: UpdateFaqDto): Promise<PrismaFaq> {
    await this.findOne(id);

    const data: Prisma.FaqUpdateInput = {};

    if (dto.siteType !== undefined) {
      data.siteType = dto.siteType as PrismaSiteType;
    }
    if (dto.question !== undefined) {
      data.question = dto.question;
    }
    if (dto.answer !== undefined) {
      data.answer = dto.answer;
    }
    if (dto.displayOrder !== undefined) {
      data.displayOrder = dto.displayOrder;
    }
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    return this.prisma.faq.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.faq.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted FAQ with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaFaq> {
    const existing = await this.prisma.faq.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted FAQ not found for id "${id}". Check the id and try again.`,
      );
    }

    const restored = await this.prisma.faq.update({
      where: { id },
      data: { deletedAt: null },
    });
    this.logger.log(`Restored FAQ with ID ${id}`);
    return restored;
  }
}
