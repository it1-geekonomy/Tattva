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
import { CmsRoles } from '../../common/decorators/roles.decorator';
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
  @CmsRoles()
  @ApiOperation({ summary: 'List pricing packages (admin)' })
  async findAll() {
    const data = await this.pricingPackagesService.findAll();
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @CmsRoles()
  @ApiOperation({ summary: 'Update pricing package (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePricingPackageDto,
  ) {
    const data = await this.pricingPackagesService.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @CmsRoles()
  @ApiOperation({ summary: 'Delete pricing package (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.pricingPackagesService.remove(id);
    return { statusCode: HttpStatus.OK };
  }

  @Post()
  @ApiBearerAuth()
  @CmsRoles()
  @ApiOperation({ summary: 'Create pricing packages (admin)' })
  async create(@Body() dto: CreatePricingPackagesDto) {
    const data = await this.pricingPackagesService.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }
}
