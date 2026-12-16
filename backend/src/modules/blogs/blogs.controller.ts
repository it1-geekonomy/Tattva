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
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import {
  AnyFilesInterceptor,
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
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
import { type CdnFile } from '../../common/storage/cdn.service';
import { BlogsService, type BlogUploadFiles } from './blogs.service';
import {
  CreateBlogBlockMultipartDto,
  UpdateBlogBlockMultipartDto,
} from './dto/blog-block-multipart.dto';
import {
  CreateBlogMultipartDto,
  UpdateBlogMultipartDto,
} from './dto/blog-multipart.dto';
import { CreateBlogBlockDto } from './dto/create-blog-block.dto';
import { CreateBlogDto } from './dto/create-blog.dto';
import { PublicBlogQueryDto } from './dto/public-blog-query.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogBlockDto } from './dto/update-blog-block.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

const BLOG_UPLOAD_FIELDS = [
  { name: 'cardImage', maxCount: 1 },
  { name: 'heroImage', maxCount: 1 },
];

@ApiTags(ApiTagsConst.BLOGS)
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published blogs for storefront (public)' })
  @ApiOkResponse({ description: 'Paginated list of published blogs' })
  async findAllPublic(@Query() query: PublicBlogQueryDto) {
    const result = await this.blogsService.findAllPublic(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published blog details by slug (public)' })
  @ApiOkResponse({ description: 'Published blog with content blocks' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.blogsService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create blog post with optional blocks (admin)' })
  @ApiBody({ type: CreateBlogMultipartDto })
  @ApiCreatedResponse({ description: 'Blog created successfully' })
  @ApiConflictResponse({ description: 'Blog slug already exists' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(
    @Body() dto: CreateBlogDto,
    @UploadedFiles() uploadedFiles?: Array<CdnFile & { fieldname?: string }>,
  ) {
    const files: BlogUploadFiles = {
      cardImage: uploadedFiles?.filter((f) => f.fieldname === 'cardImage'),
      heroImage: uploadedFiles?.filter((f) => f.fieldname === 'heroImage'),
      blockImages: new Map(
        (uploadedFiles ?? [])
          .map((f) => {
            const match =
              typeof f.fieldname === 'string'
                ? /^blockImage_(\d+)$/.exec(f.fieldname)
                : null;
            return match ? ([Number(match[1]), f] as const) : null;
          })
          .filter(
            (entry): entry is readonly [number, CdnFile] => entry !== null,
          ),
      ),
    };
    const data = await this.blogsService.create(dto, files);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List blogs with pagination and filters (admin)' })
  @ApiOkResponse({ description: 'Paginated list of blogs' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryBlogsDto) {
    const result = await this.blogsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List recently deleted blogs (CMS trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.blogsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get blog and content blocks by id (admin)' })
  @ApiOkResponse({ description: 'Blog details' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(BLOG_UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update blog post (admin)' })
  @ApiBody({ type: UpdateBlogMultipartDto })
  @ApiOkResponse({ description: 'Blog updated successfully' })
  @ApiConflictResponse({ description: 'Blog slug already exists' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBlogDto,
    @UploadedFiles() files?: BlogUploadFiles,
  ) {
    const data = await this.blogsService.update(id, dto, files);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted blog post (admin)' })
  @ApiOkResponse({ description: 'Blog restored successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.blogsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete blog post (admin)' })
  @ApiOkResponse({ description: 'Blog soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.blogsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }

  @Post(':id/blocks')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Add a content block to a blog post (admin)' })
  @ApiBody({ type: CreateBlogBlockMultipartDto })
  @ApiCreatedResponse({
    description: 'Blog content block created successfully',
  })
  @ApiConflictResponse({
    description: 'Duplicate displayOrder for this blog post',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async addBlock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateBlogBlockDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.blogsService.addBlock(id, dto, file);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Patch(':id/blocks/:blockId')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update a blog content block (admin)' })
  @ApiBody({ type: UpdateBlogBlockMultipartDto })
  @ApiOkResponse({ description: 'Blog content block updated successfully' })
  @ApiConflictResponse({
    description: 'Duplicate displayOrder for this blog post',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async updateBlock(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('blockId', ParseUUIDPipe) blockId: string,
    @Body() dto: UpdateBlogBlockDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.blogsService.updateBlock(id, blockId, dto, file);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id/blocks/:blockId')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a blog content block (admin)' })
  @ApiOkResponse({ description: 'Blog content block deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async removeBlock(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('blockId', ParseUUIDPipe) blockId: string,
  ) {
    await this.blogsService.removeBlock(id, blockId);
    return { statusCode: HttpStatus.OK };
  }
}
