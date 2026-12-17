import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RolesGuard } from './common/guards/roles.guard';
import { StorageModule } from './common/storage/storage.module';
import configuration from './config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { BlogCategoriesModule } from './modules/blog-categories/blog-categories.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { FaqsModule } from './modules/faqs/faqs.module';
import { FeaturedProjectsModule } from './modules/featured-projects/featured-projects.module';
import { HomeBannersModule } from './modules/home-banners/home-banners.module';
import { HomeStatsModule } from './modules/home-stats/home-stats.module';
import { LeadsContactModule } from './modules/leads-contact/leads-contact.module';
import { LeadsEstimateModule } from './modules/leads-estimate/leads-estimate.module';
import { LegalDocumentsModule } from './modules/legal-documents/legal-documents.module';
import { ModularProjectsModule } from './modules/modular-projects/modular-projects.module';
import { ModularServicesModule } from './modules/modular-services/modular-services.module';
import { PremiumProjectsModule } from './modules/premium-projects/premium-projects.module';
import { PremiumServicesModule } from './modules/premium-services/premium-services.module';
import { PricingFeaturesModule } from './modules/pricing-features/pricing-features.module';
import { PricingPackageFeaturesModule } from './modules/pricing-package-features/pricing-package-features.module';
import { PricingPackagesModule } from './modules/pricing-packages/pricing-packages.module';
import { TeamOverviewModule } from './modules/team-overview/team-overview.module';
import { TeamsModule } from './modules/teams/teams.module';
import { TestimonialsModule } from './modules/testimonials/testimonials.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration],
    }),
    PrismaModule,
    StorageModule,
    AuthModule,
    DashboardModule,
    UsersModule,
    HomeBannersModule,
    HomeStatsModule,
    LeadsContactModule,
    LeadsEstimateModule,
    LegalDocumentsModule,
    FaqsModule,
    TeamsModule,
    TeamOverviewModule,
    TestimonialsModule,
    BlogCategoriesModule,
    BlogsModule,
    PricingPackagesModule,
    PricingFeaturesModule,
    PricingPackageFeaturesModule,
    PremiumServicesModule,
    ModularServicesModule,
    PremiumProjectsModule,
    ModularProjectsModule,
    FeaturedProjectsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
