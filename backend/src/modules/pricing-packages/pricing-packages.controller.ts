import {
  Body,
  Controller,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreatePricingPackagesDto } from './dto/create-pricing-package.dto';
import { PricingPackagesService } from './pricing-packages.service';

@ApiTags(ApiTagsConst.PRICING)
@Controller('pricing-packages')
export class PricingPackagesController {
  constructor(private readonly pricingPackagesService: PricingPackagesService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create pricing packages (admin)' })
  async create(@Body() dto: CreatePricingPackagesDto) {
    const data = await this.pricingPackagesService.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }
}
