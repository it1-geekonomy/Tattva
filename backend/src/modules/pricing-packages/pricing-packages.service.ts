import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePricingPackagesDto } from './dto/create-pricing-package.dto';

@Injectable()
export class PricingPackagesService {
  constructor(private readonly prisma: PrismaService) {}

 create(dto: CreatePricingPackagesDto) {
  return this.prisma.$transaction(async (tx) =>
    Promise.all(
      dto.packages.map((item) =>
        tx.pricingPackage.create({
          data: {
            name: item.name.trim(),
            bhkType: item.bhkType.trim(),
            description: item.description?.trim() ?? null,
            startingPrice: item.startingPrice,
            isPopular: item.isPopular ?? false,
            packageHighlights: item.packageHighlights ?? [],
            status: item.status ?? true,
          },
        }),
      ),
    ),
  );
}
}
