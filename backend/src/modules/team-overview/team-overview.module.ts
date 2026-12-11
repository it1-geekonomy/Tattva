import { Module } from '@nestjs/common';
import { TeamOverviewController } from './team-overview.controller';
import { TeamOverviewService } from './team-overview.service';

@Module({
  controllers: [TeamOverviewController],
  providers: [TeamOverviewService],
  exports: [TeamOverviewService],
})
export class TeamOverviewModule {}
