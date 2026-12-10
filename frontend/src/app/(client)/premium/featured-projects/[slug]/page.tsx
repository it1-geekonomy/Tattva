import { Suspense } from "react";
import Banner from "@/shared/components/Bannersection";
import { FaqSection, MeaningfulCtaSection } from "@/domains/home";
import {
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_BANNER,
} from "@/domains/featured-projects/constants/featuredProjects";
import ProjectDetailContent from "@/domains/featured-projects/components/ProjectDetailContent";

export function generateStaticParams() {
  return FEATURED_PROJECTS.filter((project) => project.detail).map((project) => ({
    slug: project.slug,
  }));
}

export default function PremiumFeaturedProjectDetailPage({
  params,
}: PageProps<"/premium/featured-projects/[slug]">) {
  return (
    <main className="w-full">
      <Banner image={FEATURED_PROJECTS_BANNER.image} content={FEATURED_PROJECTS_BANNER.content} />
      <Suspense fallback={<div className="min-h-screen w-full" />}>
        <ProjectDetailContent params={params} />
      </Suspense>
      <FaqSection />
      <MeaningfulCtaSection />
    </main>
  );
}