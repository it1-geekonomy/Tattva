import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BlogCategory as PrismaBlogCategory,
  ContentStatus as PrismaContentStatus,
  Prisma,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBlogCategoryDto } from './dto/create-blog-category.dto';
import { QueryBlogCategoriesDto } from './dto/query-blog-categories.dto';
import { UpdateBlogCategoryDto } from './dto/update-blog-category.dto';

@Injectable()
export class BlogCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBlogCategoryDto): Promise<PrismaBlogCategory> {
    try {
      return await this.prisma.blogCategory.create({
        data: {
          name: dto.name.trim(),
          status: (dto.status ??
            ContentStatus.PUBLISHED) as PrismaContentStatus,
        },
      });
    } catch (error) {
      this.throwIfNameConflict(error);
      throw error;
    }
  }

  findAllPublic(): Promise<PrismaBlogCategory[]> {
    return this.prisma.blogCategory.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ name: 'asc' }],
    });
  }

  async findAll(
    query: QueryBlogCategoriesDto,
  ): Promise<PaginatedResult<PrismaBlogCategory>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.BlogCategoryWhereInput = {
      ...(query.status && { status: query.status as PrismaContentStatus }),
      ...(query.onlyDeleted
        ? { deletedAt: { not: null } }
        : !query.includeDeleted && { deletedAt: null }),
      ...(search && { name: { contains: search, mode: 'insensitive' } ,}),
    };

    const orderBy: Prisma.BlogCategoryOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ name: 'asc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.blogCategory.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blogCategory.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<PrismaBlogCategory>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaBlogCategory> {
    const category = await this.prisma.blogCategory.findFirst({
      where: { id, deletedAt: null },
    });
    if (!category) {
      throw new NotFoundException(`Blog category not found for id "${id}".`);
    }
    return category;
  }

  async update(
    id: string,
    dto: UpdateBlogCategoryDto,
  ): Promise<PrismaBlogCategory> {
    await this.findOne(id);
    try {
      return await this.prisma.blogCategory.update({
        where: { id },
        data: {
          ...(dto.name !== undefined && { name: dto.name.trim() }),
          ...(dto.status !== undefined && {
            status: dto.status as PrismaContentStatus,
          }),
        },
      });
    } catch (error) {
      this.throwIfNameConflict(error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.blogCategory.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<PrismaBlogCategory> {
    const existing = await this.prisma.blogCategory.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted blog category not found for id "${id}".`,
      );
    }
    return this.prisma.blogCategory.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  private throwIfNameConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'A blog category with this name already exists.',
      );
    }
  }
}
