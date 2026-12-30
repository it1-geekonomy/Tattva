import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePricingPackagesDto } from './dto/create-pricing-package.dto';
import { UpdatePricingPackageDto } from './dto/update-pricing-package.dto';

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

  findAllPublic() {
    return this.prisma.pricingPackage.findMany({
      where: { status: true, deletedAt: null },
      select: {
        id: true,
        name: true,
        bhkType: true,
        description: true,
        startingPrice: true,
        isPopular: true,
        packageHighlights: true,
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
  }

  findAll(onlyDeleted = false) {
    return this.prisma.pricingPackage.findMany({
      where: onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null },
      orderBy: onlyDeleted
        ? [{ deletedAt: 'desc' }]
        : [{ createdAt: 'asc' }, { id: 'asc' }],
    });
  }

  findDeleted() {
    return this.findAll(true);
  }

  async findOne(id: string) {
    const pkg = await this.prisma.pricingPackage.findFirst({
      where: { id, deletedAt: null },
    });
    if (!pkg) {
      throw new NotFoundException('Pricing package not found');
    }
    return pkg;
  }

async update(id: string, dto: UpdatePricingPackageDto) {
  await this.findOne(id);
  return this.prisma.pricingPackage.update({
    where: { id },
    data: {
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.bhkType !== undefined && { bhkType: dto.bhkType.trim() }),
      ...(dto.description !== undefined && {
        description: dto.description?.trim() || null,
      }),
      ...(dto.startingPrice !== undefined && {
        startingPrice: dto.startingPrice,
      }),
      ...(dto.isPopular !== undefined && { isPopular: dto.isPopular }),
      ...(dto.packageHighlights !== undefined && {
        packageHighlights: dto.packageHighlights,
      }),
      ...(dto.status !== undefined && { status: dto.status }),
    },
  });
}

async remove(id: string) {
  await this.findOne(id);
  await this.prisma.pricingPackage.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

async restore(id: string) {
  const existing = await this.prisma.pricingPackage.findFirst({
    where: { id, deletedAt: { not: null } },
  });
  if (!existing) {
    throw new NotFoundException('Deleted pricing package not found');
  }
  return this.prisma.pricingPackage.update({
    where: { id },
    data: { deletedAt: null },
  });
}
}
