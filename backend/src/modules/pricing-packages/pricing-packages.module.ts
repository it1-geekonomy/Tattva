import { Module } from '@nestjs/common';
import { PricingPackagesController } from './pricing-packages.controller';
import { PricingPackagesService } from './pricing-packages.service';

@Module({
  controllers: [PricingPackagesController],
  providers: [PricingPackagesService],
  exports: [PricingPackagesService],
})
export class PricingPackagesModule {}
