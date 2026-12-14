import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreatePricingComparisonDto } from './dto/create-pricing-comparison.dto';
import { PricingPackageFeaturesService } from './pricing-package-features.service';

@ApiTags(ApiTagsConst.PRICING)
@Controller('pricing-comparison')
export class PricingComparisonController {
  constructor(
    private readonly pricingPackageFeaturesService: PricingPackageFeaturesService,
  ) {}

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create or update pricing comparison (admin)' })
  async create(@Body() dto: CreatePricingComparisonDto) {
    const data =
      await this.pricingPackageFeaturesService.createComparison(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }
}
