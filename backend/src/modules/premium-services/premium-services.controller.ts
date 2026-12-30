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
import { CreatePremiumServiceDto } from './dto/create-premium-service.dto';
import {
  CreatePremiumServiceMultipartDto,
  UpdatePremiumServiceMultipartDto,
} from './dto/premium-service-multipart.dto';
import { QueryPremiumServicesDto } from './dto/query-premium-services.dto';
import { UpdatePremiumServiceDto } from './dto/update-premium-service.dto';
import {
  PremiumServicesService,
  type PremiumServiceUploadFiles,
} from './premium-services.service';

const UPLOAD_FIELDS = [
  { name: 'cardImage', maxCount: 1 },
  { name: 'iconImage', maxCount: 1 },
  { name: 'galleryImage1', maxCount: 1 },
  { name: 'galleryImage2', maxCount: 1 },
];

@ApiTags(ApiTagsConst.PREMIUM_SERVICES)
@Controller('premium-services')
export class PremiumServicesController {
  constructor(
    private readonly premiumServicesService: PremiumServicesService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List published premium services (public)' })
  async findAllPublic() {
    const data = await this.premiumServicesService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Public()
  @Get('public/:slug')
  @ApiOperation({ summary: 'Get published premium service by slug (public)' })
  async findPublicBySlug(@Param('slug') slug: string) {
    const data = await this.premiumServicesService.findPublicBySlug(slug);
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreatePremiumServiceMultipartDto })
  @ApiOperation({ summary: 'Create premium service (admin)' })
  async create(
    @Body() dto: CreatePremiumServiceDto,
    @UploadedFiles() files?: PremiumServiceUploadFiles,
  ) {
    const data = await this.premiumServicesService.create(dto, files);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List premium services with pagination (admin)' })
  async findAll(@Query() query: QueryPremiumServicesDto) {
    const result = await this.premiumServicesService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted premium services (trash)' })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.premiumServicesService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get premium service by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.premiumServicesService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdatePremiumServiceMultipartDto })
  @ApiOperation({ summary: 'Update premium service (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePremiumServiceDto,
    @UploadedFiles() files?: PremiumServiceUploadFiles,
  ) {
    const data = await this.premiumServicesService.update(id, dto, files);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted premium service (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.premiumServicesService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete premium service (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.premiumServicesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
