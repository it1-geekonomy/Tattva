import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { PremiumServicesController } from './premium-services.controller';
import { PremiumServicesService } from './premium-services.service';

@Module({
  imports: [PrismaModule],
  controllers: [PremiumServicesController],
  providers: [PremiumServicesService],
  exports: [PremiumServicesService],
})
export class PremiumServicesModule {}
