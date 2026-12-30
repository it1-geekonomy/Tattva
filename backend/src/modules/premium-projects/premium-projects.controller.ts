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
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreatePremiumProjectDto } from './dto/create-premium-project.dto';
import {
  CreatePremiumProjectMultipartDto,
  UpdatePremiumProjectMultipartDto,
} from './dto/premium-project-multipart.dto';
import { QueryPremiumProjectsDto } from './dto/query-premium-projects.dto';
import { UpdatePremiumProjectDto } from './dto/update-premium-project.dto';
import {
  PremiumProjectsService,
  type PremiumProjectUploadFiles,
} from './premium-projects.service';

const UPLOAD_FIELDS = [
  { name: 'cardImage', maxCount: 1 },
  { name: 'heroImages', maxCount: 4 },
  { name: 'galleryImages', maxCount: 12 },
];

@ApiTags(ApiTagsConst.PREMIUM_PROJECTS)
@Controller('premium-projects')
export class PremiumProjectsController {
  constructor(
    private readonly premiumProjectsService: PremiumProjectsService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published premium projects (public)' })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'showOnHome', required: false, type: Boolean })
  async findAllPublic(
    @Query('category') category?: string,
    @Query('showOnHome') showOnHome?: string,
  ) {
    const parsedShowOnHome =
      showOnHome === 'true'
        ? true
        : showOnHome === 'false'
          ? false
          : undefined;
    const data = await this.premiumProjectsService.findAllPublic(
      category,
      parsedShowOnHome,
    );
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published premium project by slug (public)' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.premiumProjectsService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreatePremiumProjectMultipartDto })
  @ApiOperation({ summary: 'Create premium project (admin)' })
  async create(
    @Body() dto: CreatePremiumProjectDto,
    @UploadedFiles() files?: PremiumProjectUploadFiles,
  ) {
    const data = await this.premiumProjectsService.create(dto, files);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List premium projects with pagination (admin)' })
  async findAll(@Query() query: QueryPremiumProjectsDto) {
    const result = await this.premiumProjectsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted premium projects (trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.premiumProjectsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get premium project by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.premiumProjectsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdatePremiumProjectMultipartDto })
  @ApiOperation({ summary: 'Update premium project (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePremiumProjectDto,
    @UploadedFiles() files?: PremiumProjectUploadFiles,
  ) {
    const data = await this.premiumProjectsService.update(id, dto, files);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted premium project (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.premiumProjectsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete premium project (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.premiumProjectsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
