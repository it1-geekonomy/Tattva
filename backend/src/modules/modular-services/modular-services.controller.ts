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
import { CreateModularServiceDto } from './dto/create-modular-service.dto';
import {
  CreateModularServiceMultipartDto,
  UpdateModularServiceMultipartDto,
} from './dto/modular-service-multipart.dto';
import { QueryModularServicesDto } from './dto/query-modular-services.dto';
import { UpdateModularServiceDto } from './dto/update-modular-service.dto';
import {
  ModularServicesService,
  type ModularServiceUploadFiles,
} from './modular-services.service';

type UploadedMultipartFile = CdnFile & { fieldname?: string };

function mapUploadFiles(
  uploadedFiles?: UploadedMultipartFile[],
): ModularServiceUploadFiles {
  return {
    cardImage: uploadedFiles?.filter((f) => f.fieldname === 'cardImage'),
    bannerImage: uploadedFiles?.filter((f) => f.fieldname === 'bannerImage'),
    designDetailsImage: uploadedFiles?.filter(
      (f) => f.fieldname === 'designDetailsImage',
    ),
    layoutImages: new Map(
      (uploadedFiles ?? [])
        .map((f) => {
          const match =
            typeof f.fieldname === 'string'
              ? /^layoutImage_(\d+)$/.exec(f.fieldname)
              : null;
          return match ? ([Number(match[1]), f] as const) : null;
        })
        .filter(
          (entry): entry is readonly [number, CdnFile] => entry !== null,
        ),
    ),
  };
}

@ApiTags(ApiTagsConst.MODULAR_SERVICES)
@Controller('modular-services')
export class ModularServicesController {
  constructor(
    private readonly modularServicesService: ModularServicesService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published modular services (public)' })
  async findAllPublic() {
    const data = await this.modularServicesService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published modular service by slug (public)' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.modularServicesService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateModularServiceMultipartDto })
  @ApiOperation({ summary: 'Create modular service (admin)' })
  async create(
    @Body() dto: CreateModularServiceDto,
    @UploadedFiles() uploadedFiles?: UploadedMultipartFile[],
  ) {
    const data = await this.modularServicesService.create(
      dto,
      mapUploadFiles(uploadedFiles),
    );
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List modular services with pagination (admin)' })
  async findAll(@Query() query: QueryModularServicesDto) {
    const result = await this.modularServicesService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted modular services (trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.modularServicesService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get modular service by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.modularServicesService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateModularServiceMultipartDto })
  @ApiOperation({ summary: 'Update modular service (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateModularServiceDto,
    @UploadedFiles() uploadedFiles?: UploadedMultipartFile[],
  ) {
    const data = await this.modularServicesService.update(
      id,
      dto,
      mapUploadFiles(uploadedFiles),
    );
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted modular service (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.modularServicesService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete modular service (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.modularServicesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
