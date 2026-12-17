import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ModularServicesController } from './modular-services.controller';
import { ModularServicesService } from './modular-services.service';

@Module({
  imports: [PrismaModule],
  controllers: [ModularServicesController],
  providers: [ModularServicesService],
  exports: [ModularServicesService],
})
export class ModularServicesModule {}
