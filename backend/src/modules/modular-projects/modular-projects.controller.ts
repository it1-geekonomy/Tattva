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
import { AnyFilesInterceptor } from '@nestjs/platform-express';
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
import { type CdnFile } from '../../common/storage/cdn.service';
import { CreateModularProjectDto } from './dto/create-modular-project.dto';
import {
  CreateModularProjectMultipartDto,
  UpdateModularProjectMultipartDto,
} from './dto/modular-project-multipart.dto';
import { QueryModularProjectsDto } from './dto/query-modular-projects.dto';
import { UpdateModularProjectDto } from './dto/update-modular-project.dto';
import {
  ModularProjectsService,
  type ModularProjectUploadFiles,
} from './modular-projects.service';

type UploadedMultipartFile = CdnFile & { fieldname?: string };

function mapUploadFiles(
  uploadedFiles?: UploadedMultipartFile[],
): ModularProjectUploadFiles {
  return {
    cardImage: uploadedFiles?.filter((f) => f.fieldname === 'cardImage'),
    detailsImage: uploadedFiles?.filter((f) => f.fieldname === 'detailsImage'),
    galleryMainImage: uploadedFiles?.filter(
      (f) => f.fieldname === 'galleryMainImage',
    ),
    galleryImages: uploadedFiles?.filter(
      (f) => f.fieldname === 'galleryImages',
    ),
    spaceImages: new Map(
      (uploadedFiles ?? [])
        .map((f) => {
          const match =
            typeof f.fieldname === 'string'
              ? /^spaceImage_(\d+)$/.exec(f.fieldname)
              : null;
          return match ? ([Number(match[1]), f] as const) : null;
        })
        .filter(
          (entry): entry is readonly [number, CdnFile] => entry !== null,
        ),
    ),
  };
}

@ApiTags(ApiTagsConst.MODULAR_PROJECTS)
@Controller('modular-projects')
export class ModularProjectsController {
  constructor(
    private readonly modularProjectsService: ModularProjectsService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published modular projects (public)' })
  async findAllPublic(@Query('category') category?: string) {
    const data = await this.modularProjectsService.findAllPublic(category);
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/home')
  @ApiOperation({ summary: 'List featured home modular projects (public)' })
  async findHomePublic() {
    const data = await this.modularProjectsService.findHomePublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published modular project by slug (public)' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.modularProjectsService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateModularProjectMultipartDto })
  @ApiOperation({ summary: 'Create modular project (admin)' })
  async create(
    @Body() dto: CreateModularProjectDto,
    @UploadedFiles() uploadedFiles?: UploadedMultipartFile[],
  ) {
    const data = await this.modularProjectsService.create(
      dto,
      mapUploadFiles(uploadedFiles),
    );
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List modular projects with pagination (admin)' })
  async findAll(@Query() query: QueryModularProjectsDto) {
    const result = await this.modularProjectsService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted modular projects (trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.modularProjectsService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get modular project by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.modularProjectsService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateModularProjectMultipartDto })
  @ApiOperation({ summary: 'Update modular project (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateModularProjectDto,
    @UploadedFiles() uploadedFiles?: UploadedMultipartFile[],
  ) {
    const data = await this.modularProjectsService.update(
      id,
      dto,
      mapUploadFiles(uploadedFiles),
    );
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted modular project (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.modularProjectsService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete modular project (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.modularProjectsService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
