import { Body, Controller, Get, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { CmsRoles } from '../../common/decorators/roles.decorator';
import { CreatePricingComparisonDto } from './dto/create-pricing-comparison.dto';
import { PricingPackageFeaturesService } from './pricing-package-features.service';

@ApiTags(ApiTagsConst.PRICING)
@Controller('pricing-comparison')
export class PricingComparisonController {
  constructor(
    private readonly pricingPackageFeaturesService: PricingPackageFeaturesService,
  ) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List pricing comparison (public)' })
  async findPublic() {
    const data =
      await this.pricingPackageFeaturesService.findAllComparison();
    return { statusCode: HttpStatus.OK, data };
  }

  @Get()
  @ApiBearerAuth()
  @CmsRoles()
  @ApiOperation({ summary: 'List pricing comparison (admin)' })
  async findAll() {
    const data =
      await this.pricingPackageFeaturesService.findAllComparison();
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @CmsRoles()
  @ApiOperation({ summary: 'Create or update pricing comparison (admin)' })
  async create(@Body() dto: CreatePricingComparisonDto) {
    const data =
      await this.pricingPackageFeaturesService.createComparison(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }
}
