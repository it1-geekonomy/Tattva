import { Module } from '@nestjs/common';
import { PricingComparisonController } from './pricing-comparison.controller';
import { PricingPackageFeaturesService } from './pricing-package-features.service';

@Module({
  controllers: [PricingComparisonController],
  providers: [PricingPackageFeaturesService],
  exports: [PricingPackageFeaturesService],
})
export class PricingPackageFeaturesModule {}
