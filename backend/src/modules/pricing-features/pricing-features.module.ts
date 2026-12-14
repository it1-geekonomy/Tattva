import { Module } from '@nestjs/common';
import { PricingFeaturesService } from './pricing-features.service';

@Module({
  providers: [PricingFeaturesService],
  exports: [PricingFeaturesService],
})
export class PricingFeaturesModule {}
