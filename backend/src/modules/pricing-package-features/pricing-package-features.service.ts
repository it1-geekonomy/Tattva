import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePricingComparisonDto } from './dto/create-pricing-comparison.dto';

@Injectable()
export class PricingPackageFeaturesService {
  constructor(private readonly prisma: PrismaService) {}

  createComparison(dto: CreatePricingComparisonDto) {
    return this.prisma.$transaction(async (tx) => {
      let displayOrder = 1;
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
          deletedAt: null,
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
              displayOrder,
              status: true,
            },
            update: {
              displayOrder,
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
            displayOrder,
            packageValues: featureDto.packageValues.map((value) => ({
              packageId: value.packageId,
              featureValue: value.featureValue.trim(),
            })),
          });
          displayOrder += 1;
        }

        categoryResults.push({
          categoryName: category.categoryName.trim(),
          features: featureResults,
        });
      }

      return { categories: categoryResults };
    });
  }

  findAllComparison() {
    return this.prisma.$transaction(async (tx) => {
      const features = await tx.pricingFeature.findMany({
        where: { status: true },
        include: {
          packageFeatures: {
            include: {
              package: true,
            },
          },
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      });

      const categories = new Map<
        string,
        Array<{
          id: string;
          featureName: string;
          displayOrder: number;
          packageValues: Array<{
            packageId: string;
            featureValue: string;
          }>;
        }>
      >();

      for (const feature of features) {
        const categoryFeatures = categories.get(feature.categoryName) ?? [];
        categoryFeatures.push({
          id: feature.id,
          featureName: feature.featureName,
          displayOrder: feature.displayOrder,
          packageValues: feature.packageFeatures
            .filter(
              (mapping) =>
                mapping.package?.status !== false &&
                !mapping.package?.deletedAt,
            )
            .map((mapping) => ({
              packageId: mapping.packageId,
              featureValue: mapping.featureValue,
            })),
        });
        categories.set(feature.categoryName, categoryFeatures);
      }

      return {
        categories: [...categories.entries()].map(
          ([categoryName, categoryFeatures]) => ({
            categoryName,
            features: categoryFeatures,
          }),
        ),
      };
    });
  }
}
