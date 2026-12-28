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
const IMAGE_FIELDS = [
  ['clientImage', 'clientImageUrl'],
  ['testimonialImage', 'testimonialImageUrl'],
] as const;

type ImageUrlField = (typeof IMAGE_FIELDS)[number][1];
type UploadedImageUrls = Partial<Record<ImageUrlField, string>>;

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
    const { result } = await this.withUploadedImages(files, (urls) =>
      this.prisma.testimonial.create({
        data: {
          clientName: dto.clientName.trim(),
          projectName: dto.projectName?.trim() || null,
          message: dto.message.trim(),
          clientImageUrl: urls.clientImageUrl ?? null,
          testimonialImageUrl: urls.testimonialImageUrl ?? null,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      }),
    );
    this.logger.log(`Created testimonial with ID ${result.id}`);
    return result;
  }

  findAllPublic() {
    return this.prisma.testimonial.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      select: {
        id: true,
        clientName: true,
        projectName: true,
        message: true,
        clientImageUrl: true,
        testimonialImageUrl: true,
      },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async findAll(
    query: QueryTestimonialsDto,
  ): Promise<PaginatedResult<PrismaTestimonial>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.TestimonialWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.onlyDeleted
        ? { deletedAt: { not: null } }
        : !query.includeDeleted && { deletedAt: null }),
      ...(search && {
        OR: [
          { clientName: { contains: search, mode: 'insensitive' } },
          { projectName: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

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
    const data: Prisma.TestimonialUpdateInput = {
      ...(dto.clientName !== undefined && {
        clientName: dto.clientName.trim(),
      }),
      ...(dto.projectName !== undefined && {
        projectName: dto.projectName.trim() || null,
      }),
      ...(dto.message !== undefined && { message: dto.message.trim() }),
      ...(dto.status !== undefined && {
        status: dto.status as PrismaContentStatus,
      }),
    };

    const { result: updated, uploaded } = await this.withUploadedImages(
      files,
      (urls) =>
        this.prisma.testimonial.update({
          where: { id },
          data: { ...data, ...urls },
        }),
    );

    await Promise.all(
      IMAGE_FIELDS.filter(
        ([, urlKey]) =>
          uploaded[urlKey] && existing[urlKey] !== updated[urlKey],
      ).map(([, urlKey]) => this.cdnService.delete(existing[urlKey])),
    );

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

  private async withUploadedImages<T>(
    files: TestimonialUploadFiles | undefined,
    persist: (uploaded: UploadedImageUrls) => Promise<T>,
  ): Promise<{ result: T; uploaded: UploadedImageUrls }> {
    const uploaded: UploadedImageUrls = {};
    try {
      for (const [field, urlKey] of IMAGE_FIELDS) {
        const file = files?.[field]?.[0];
        if (file) {
          uploaded[urlKey] = await this.cdnService.upload(
            file,
            CDN_FOLDER,
            'image',
          );
        }
      }
      return { result: await persist(uploaded), uploaded };
    } catch (err) {
      await Promise.all(
        Object.values(uploaded).map((url) => this.cdnService.delete(url)),
      );
      throw err;
    }
  }
}
