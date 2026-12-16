import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { FeaturedProjectsController } from './featured-projects.controller';
import { FeaturedProjectsService } from './featured-projects.service';

@Module({
  imports: [PrismaModule],
  controllers: [FeaturedProjectsController],
  providers: [FeaturedProjectsService],
  exports: [FeaturedProjectsService],
})
export class FeaturedProjectsModule {}
