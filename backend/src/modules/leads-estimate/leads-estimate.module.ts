import { Module } from '@nestjs/common';
import { LeadsEstimateController } from './leads-estimate.controller';
import { LeadsEstimateService } from './leads-estimate.service';

@Module({
  controllers: [LeadsEstimateController],
  providers: [LeadsEstimateService],
  exports: [LeadsEstimateService],
})
export class LeadsEstimateModule {}
