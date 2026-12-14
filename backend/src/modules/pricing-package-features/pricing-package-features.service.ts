import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePricingComparisonDto } from './dto/create-pricing-comparison.dto';

@Injectable()
export class PricingPackageFeaturesService {
  constructor(private readonly prisma: PrismaService) {}

  createComparison(dto: CreatePricingComparisonDto) {
    return this.prisma.$transaction(async (tx) => {
      const packageIds = [
        ...new Set(
          dto.categories.flatMap((category) =>
            category.features.flatMap((feature) =>
              feature.packageValues.map((value) => value.packageId),
            ),
          ),
        ),
      ];

      const activePackages = await tx.pricingPackage.findMany({
        where: {
          id: { in: packageIds },
          status: true,
        },
        select: { id: true },
      });
      const activePackageIds = new Set(
        activePackages.map((item) => item.id),
      );
      const missingPackageIds = packageIds.filter(
        (packageId) => !activePackageIds.has(packageId),
      );

      if (missingPackageIds.length) {
        throw new BadRequestException(
          `Active package(s) not found: ${missingPackageIds.join(', ')}`,
        );
      }

      await tx.pricingPackageFeature.deleteMany();
      await tx.pricingFeature.deleteMany();

      const categoryResults: Array<{
        categoryName: string;
        features: Array<{
          id: string;
          featureName: string;
          displayOrder: number;
          packageValues: Array<{
            packageId: string;
            featureValue: string;
          }>;
        }>;
      }> = [];

      for (const category of dto.categories) {
        const featureResults = [];

        for (
          let featureIndex = 0;
          featureIndex < category.features.length;
          featureIndex += 1
        ) {
          const featureDto = category.features[featureIndex];
          const categoryName = category.categoryName.trim();
          const featureName = featureDto.featureName.trim();

          const feature = await tx.pricingFeature.upsert({
            where: {
              categoryName_featureName: {
                categoryName,
                featureName,
              },
            },
            create: {
              categoryName,
              featureName,
              displayOrder: featureIndex + 1,
              status: true,
            },
            update: {
              displayOrder: featureIndex + 1,
              status: true,
            },
          });

          for (const packageValue of featureDto.packageValues) {
            await tx.pricingPackageFeature.upsert({
              where: {
                packageId_featureId: {
                  packageId: packageValue.packageId,
                  featureId: feature.id,
                },
              },
              create: {
                packageId: packageValue.packageId,
                featureId: feature.id,
                featureValue: packageValue.featureValue.trim(),
              },
              update: {
                featureValue: packageValue.featureValue.trim(),
              },
            });
          }

          featureResults.push({
            id: feature.id,
            featureName,
            displayOrder: featureIndex + 1,
            packageValues: featureDto.packageValues.map((value) => ({
              packageId: value.packageId,
              featureValue: value.featureValue.trim(),
            })),
          });
        }

        categoryResults.push({
          categoryName: category.categoryName.trim(),
          features: featureResults,
        });
      }

      return { categories: categoryResults };
    });
  }
}
