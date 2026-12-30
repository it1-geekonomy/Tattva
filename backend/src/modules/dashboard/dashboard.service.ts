import { Injectable } from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  LegalDocumentType as PrismaLegalDocumentType,
  SiteType as PrismaSiteType,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      premiumBanners,
      premiumServices,
      premiumProjects,
      featuredProjects,
      premiumFaqs,
      stats,
      teams,
      testimonials,
      modularBanners,
      modularServices,
      modularProjects,
      modularFaqs,
      pricingPackages,
      blogs,
      estimateLeads,
      contactLeads,
      users,
      termsDocs,
      privacyDocs,
      publishedCount,
      draftCount,
      recentLeads,
    ] = await Promise.all([
      this.prisma.homeBanner.count({
        where: { siteType: PrismaSiteType.premium, deletedAt: null },
      }),
      this.prisma.premiumService.count({ where: { deletedAt: null } }),
      this.prisma.premiumProject.count({ where: { deletedAt: null } }),
      this.prisma.featuredProject.count({ where: { deletedAt: null } }),
      this.prisma.faq.count({
        where: { siteType: PrismaSiteType.premium, deletedAt: null },
      }),
      this.prisma.homeStat.count({ where: { deletedAt: null } }),
      this.prisma.team.count({ where: { deletedAt: null } }),
      this.prisma.testimonial.count({ where: { deletedAt: null } }),
      this.prisma.homeBanner.count({
        where: { siteType: PrismaSiteType.modular, deletedAt: null },
      }),
      this.prisma.modularService.count({ where: { deletedAt: null } }),
      this.prisma.modularProject.count({ where: { deletedAt: null } }),
      this.prisma.faq.count({
        where: { siteType: PrismaSiteType.modular, deletedAt: null },
      }),
      this.prisma.pricingPackage.count({ where: { deletedAt: null } }),
      this.prisma.blog.count({ where: { deletedAt: null } }),
      this.prisma.leadsEstimate.count({ where: { deletedAt: null } }),
      this.prisma.leadsContact.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.legalDocument.count({
        where: {
          type: PrismaLegalDocumentType.terms_and_conditions,
          deletedAt: null,
        },
      }),
      this.prisma.legalDocument.count({
        where: {
          type: PrismaLegalDocumentType.privacy_policy,
          deletedAt: null,
        },
      }),
      this.countByStatus(PrismaContentStatus.published),
      this.countByStatus(PrismaContentStatus.draft),
      this.prisma.leadsEstimate.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          formType: true,
          projectType: true,
          projectLocation: true,
          createdAt: true,
        },
      }),
    ]);

    const sectionCounts: Record<string, number> = {
      'premium-home-banners': premiumBanners,
      'premium-services': premiumServices,
      'premium-projects': premiumProjects,
      'premium-featured-projects': featuredProjects,
      'premium-faqs': premiumFaqs,
      stats,
      teams,
      testimonials,
      'modular-home-banners': modularBanners,
      'modular-services': modularServices,
      'modular-projects': modularProjects,
      'modular-faqs': modularFaqs,
      'modular-pricing': pricingPackages,
      blogs,
      'estimate-leads': estimateLeads,
      users,
      'terms-and-conditions': termsDocs,
      'privacy-policy': privacyDocs,
    };

    const totalContentItems =
      premiumBanners +
      premiumServices +
      premiumProjects +
      featuredProjects +
      premiumFaqs +
      stats +
      teams +
      testimonials +
      modularBanners +
      modularServices +
      modularProjects +
      modularFaqs +
      pricingPackages +
      blogs;

    return {
      summary: {
        totalContentItems,
        publishedCount,
        draftCount,
        totalLeads: estimateLeads + contactLeads,
        estimateLeads,
        contactLeads,
      },
      sectionCounts,
      recentLeads,
    };
  }

  private async countByStatus(status: PrismaContentStatus): Promise<number> {
    const counts = await Promise.all([
      this.prisma.homeBanner.count({ where: { status, deletedAt: null } }),
      this.prisma.premiumService.count({ where: { status, deletedAt: null } }),
      this.prisma.modularService.count({ where: { status, deletedAt: null } }),
      this.prisma.premiumProject.count({ where: { status, deletedAt: null } }),
      this.prisma.modularProject.count({ where: { status, deletedAt: null } }),
      this.prisma.featuredProject.count({
        where: { status, deletedAt: null },
      }),
      this.prisma.faq.count({ where: { status, deletedAt: null } }),
      this.prisma.homeStat.count({ where: { status, deletedAt: null } }),
      this.prisma.team.count({ where: { status, deletedAt: null } }),
      this.prisma.testimonial.count({ where: { status, deletedAt: null } }),
      this.prisma.blog.count({ where: { status, deletedAt: null } }),
    ]);
    return counts.reduce((sum, count) => sum + count, 0);
  }
}
