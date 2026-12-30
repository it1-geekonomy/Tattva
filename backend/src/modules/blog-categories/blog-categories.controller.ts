import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { BlogCategoriesService } from './blog-categories.service';
import { CreateBlogCategoryDto } from './dto/create-blog-category.dto';
import { QueryBlogCategoriesDto } from './dto/query-blog-categories.dto';
import { UpdateBlogCategoryDto } from './dto/update-blog-category.dto';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

@ApiTags(ApiTagsConst.BLOG_CATEGORIES)
@Controller('blog-categories')
export class BlogCategoriesController {
  constructor(private readonly blogCategoriesService: BlogCategoriesService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published blog categories (public)' })
  @ApiOkResponse({ description: 'List of published blog categories' })
  async findAllPublic() {
    const data = await this.blogCategoriesService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create blog category (admin)' })
  @ApiCreatedResponse({ description: 'Blog category created successfully' })
  @ApiConflictResponse({ description: 'Blog category name already exists' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(@Body() dto: CreateBlogCategoryDto) {
    const data = await this.blogCategoriesService.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List blog categories with pagination (admin)' })
  @ApiOkResponse({ description: 'Paginated list of blog categories' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryBlogCategoriesDto) {
    const result = await this.blogCategoriesService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted blog categories (trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.blogCategoriesService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get blog category by id (admin)' })
  @ApiOkResponse({ description: 'Blog category details' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogCategoriesService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update blog category (admin)' })
  @ApiOkResponse({ description: 'Blog category updated successfully' })
  @ApiConflictResponse({ description: 'Blog category name already exists' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBlogCategoryDto,
  ) {
    const data = await this.blogCategoriesService.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted blog category (admin)' })
  @ApiOkResponse({ description: 'Blog category restored successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogCategoriesService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete blog category (admin)' })
  @ApiOkResponse({ description: 'Blog category soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    
    await this.blogCategoriesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
