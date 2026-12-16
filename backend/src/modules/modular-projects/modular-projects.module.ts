import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ModularProjectsController } from './modular-projects.controller';
import { ModularProjectsService } from './modular-projects.service';

@Module({
  imports: [PrismaModule],
  controllers: [ModularProjectsController],
  providers: [ModularProjectsService],
  exports: [ModularProjectsService],
})
export class ModularProjectsModule {}
