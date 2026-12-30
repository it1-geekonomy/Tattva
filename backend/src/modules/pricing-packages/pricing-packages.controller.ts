import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreatePricingPackagesDto } from './dto/create-pricing-package.dto';
import { UpdatePricingPackageDto } from './dto/update-pricing-package.dto';
import { PricingPackagesService } from './pricing-packages.service';

@ApiTags(ApiTagsConst.PRICING)
@Controller('pricing-packages')
export class PricingPackagesController {
  constructor(private readonly pricingPackagesService: PricingPackagesService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List active pricing packages (public)' })
  async findAllPublic() {
    const data = await this.pricingPackagesService.findAllPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List pricing packages (admin)' })
  async findAll() {
    const data = await this.pricingPackagesService.findAll();
    return { statusCode: HttpStatus.OK, data };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted pricing packages (CMS trash)' })
  async findDeleted() {
    const data = await this.pricingPackagesService.findDeleted();
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update pricing package (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePricingPackageDto,
  ) {
    const data = await this.pricingPackagesService.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore deleted pricing package (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.pricingPackagesService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete pricing package (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.pricingPackagesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create pricing packages (admin)' })
  async create(@Body() dto: CreatePricingPackagesDto) {
    const data = await this.pricingPackagesService.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }
}
