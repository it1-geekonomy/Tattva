import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { PremiumProjectsController } from './premium-projects.controller';
import { PremiumProjectsService } from './premium-projects.service';

@Module({
  imports: [PrismaModule],
  controllers: [PremiumProjectsController],
  providers: [PremiumProjectsService],
  exports: [PremiumProjectsService],
})
export class PremiumProjectsModule {}
