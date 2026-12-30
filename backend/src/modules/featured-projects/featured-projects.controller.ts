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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreateFeaturedProjectDto } from './dto/create-featured-project.dto';
import {
  CreateFeaturedProjectMultipartDto,
  UpdateFeaturedProjectMultipartDto,
} from './dto/featured-project-multipart.dto';
import { QueryFeaturedProjectsDto } from './dto/query-featured-projects.dto';
import { UpdateFeaturedProjectDto } from './dto/update-featured-project.dto';
import {
  FeaturedProjectsService,
  type FeaturedProjectUploadFiles,
} from './featured-projects.service';

const UPLOAD_FIELDS = [
  { name: 'cardImage', maxCount: 1 },
  { name: 'mainImage', maxCount: 1 },
  { name: 'galleryImages', maxCount: 8 },
];

@ApiTags(ApiTagsConst.FEATURED_PROJECTS)
@Controller('featured-projects')
export class FeaturedProjectsController {
  constructor(
    private readonly featuredProjectsService: FeaturedProjectsService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published featured projects (public)' })
  async findAllPublic() {
    const data = await this.featuredProjectsService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published featured project by slug (public)' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.featuredProjectsService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateFeaturedProjectMultipartDto })
  @ApiOperation({ summary: 'Create featured project (admin)' })
  async create(
    @Body() dto: CreateFeaturedProjectDto,
    @UploadedFiles() files?: FeaturedProjectUploadFiles,
  ) {
    const data = await this.featuredProjectsService.create(dto, files);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List featured projects with pagination (admin)' })
  async findAll(@Query() query: QueryFeaturedProjectsDto) {
    const result = await this.featuredProjectsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted featured projects (trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.featuredProjectsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get featured project by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.featuredProjectsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateFeaturedProjectMultipartDto })
  @ApiOperation({ summary: 'Update featured project (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFeaturedProjectDto,
    @UploadedFiles() files?: FeaturedProjectUploadFiles,
  ) {
    const data = await this.featuredProjectsService.update(id, dto, files);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted featured project (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.featuredProjectsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete featured project (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.featuredProjectsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
