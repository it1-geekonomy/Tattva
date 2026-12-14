import { PartialType } from '@nestjs/swagger';
import { PricingPackageItemDto } from './create-pricing-package.dto';

export class UpdatePricingPackageDto extends PartialType(
  PricingPackageItemDto,
) {}
