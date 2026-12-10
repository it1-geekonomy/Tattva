import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Prisma,
  Testimonial as PrismaTestimonial,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { QueryTestimonialsDto } from './dto/query-testimonials.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';

const CDN_FOLDER = 'testimonials';

export interface TestimonialUploadFiles {
  clientImage?: CdnFile[];
  testimonialImage?: CdnFile[];
}

@Injectable()
export class TestimonialsService {
  private readonly logger = new Logger(TestimonialsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateTestimonialDto,
    files?: TestimonialUploadFiles,
  ): Promise<PrismaTestimonial> {
    const clientImageFile = files?.clientImage?.[0];
    const testimonialImageFile = files?.testimonialImage?.[0];

    let clientImageUrl: string | null = null;
    let testimonialImageUrl: string | null = null;

    try {
      if (clientImageFile) {
        clientImageUrl = await this.cdnService.upload(
          clientImageFile,
          CDN_FOLDER,
          'image',
        );
      }

      if (testimonialImageFile) {
        testimonialImageUrl = await this.cdnService.upload(
          testimonialImageFile,
          CDN_FOLDER,
          'image',
        );
      }

      const saved = await this.prisma.testimonial.create({
        data: {
          clientName: dto.clientName.trim(),
          projectName: dto.projectName?.trim() || null,
          message: dto.message.trim(),
          clientImageUrl,
          testimonialImageUrl,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
      this.logger.log(`Created testimonial with ID ${saved.id}`);
      return saved;
    } catch (err) {
      await Promise.all([
        this.cdnService.delete(clientImageUrl),
        this.cdnService.delete(testimonialImageUrl),
      ]);
      throw err;
    }
  }

  findAllPublic(): Promise<PrismaTestimonial[]> {
    return this.prisma.testimonial.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async findAll(
    query: QueryTestimonialsDto,
  ): Promise<PaginatedResult<PrismaTestimonial>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.TestimonialWhereInput = {};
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
        { clientName: { contains: search, mode: 'insensitive' } },
        { projectName: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.TestimonialOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ createdAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.testimonial.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.testimonial.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<PrismaTestimonial>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaTestimonial> {
    const testimonial = await this.prisma.testimonial.findFirst({
      where: { id, deletedAt: null },
    });
    if (!testimonial) {
      throw new NotFoundException(
        `Testimonial not found for id "${id}". Check the id and try again.`,
      );
    }
    return testimonial;
  }

  async update(
    id: string,
    dto: UpdateTestimonialDto,
    files?: TestimonialUploadFiles,
  ): Promise<PrismaTestimonial> {
    const existing = await this.findOne(id);

    const data: Prisma.TestimonialUpdateInput = {};
    if (dto.clientName !== undefined) {
      data.clientName = dto.clientName.trim();
    }
    if (dto.projectName !== undefined) {
      data.projectName = dto.projectName.trim() || null;
    }
    if (dto.message !== undefined) {
      data.message = dto.message.trim();
    }
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    const clientImageFile = files?.clientImage?.[0];
    const testimonialImageFile = files?.testimonialImage?.[0];
    let uploadedClientImageUrl: string | undefined;
    let uploadedTestimonialImageUrl: string | undefined;

    let updated: PrismaTestimonial;
    try {
      if (clientImageFile) {
        uploadedClientImageUrl = await this.cdnService.upload(
          clientImageFile,
          CDN_FOLDER,
          'image',
        );
        data.clientImageUrl = uploadedClientImageUrl;
      }

      if (testimonialImageFile) {
        uploadedTestimonialImageUrl = await this.cdnService.upload(
          testimonialImageFile,
          CDN_FOLDER,
          'image',
        );
        data.testimonialImageUrl = uploadedTestimonialImageUrl;
      }

      updated = await this.prisma.testimonial.update({
        where: { id },
        data,
      });
    } catch (err) {
      await Promise.all([
        this.cdnService.delete(uploadedClientImageUrl),
        this.cdnService.delete(uploadedTestimonialImageUrl),
      ]);
      throw err;
    }

    if (
      uploadedClientImageUrl &&
      existing.clientImageUrl !== updated.clientImageUrl
    ) {
      await this.cdnService.delete(existing.clientImageUrl);
      this.logger.log(`Replaced client CDN image for testimonial ID ${id}`);
    }

    if (
      uploadedTestimonialImageUrl &&
      existing.testimonialImageUrl !== updated.testimonialImageUrl
    ) {
      await this.cdnService.delete(existing.testimonialImageUrl);
      this.logger.log(
        `Replaced testimonial CDN image for testimonial ID ${id}`,
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.testimonial.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted testimonial with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaTestimonial> {
    const existing = await this.prisma.testimonial.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted testimonial not found for id "${id}". Check the id and try again.`,
      );
    }

    const restored = await this.prisma.testimonial.update({
      where: { id },
      data: { deletedAt: null },
    });
    this.logger.log(`Restored testimonial with ID ${id}`);
    return restored;
  }
}
