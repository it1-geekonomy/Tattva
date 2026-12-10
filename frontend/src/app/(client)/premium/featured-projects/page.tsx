import Banner from "@/shared/components/Bannersection";
import { FaqSection, MeaningfulCtaSection } from "@/domains/home";
import { FEATURED_PROJECTS_BANNER } from "@/domains/featured-projects/constants/featuredProjects";
import FeaturedProjectsIntroSection from "@/domains/featured-projects/components/FeaturedProjectsIntroSection";
import FeaturedProjectsGridSection from "@/domains/featured-projects/components/FeaturedProjectsGridSection";

export default function PremiumFeaturedProjectsPage() {
  return (
    <main className="w-full">
      <Banner image={FEATURED_PROJECTS_BANNER.image} content={FEATURED_PROJECTS_BANNER.content} />
      <FeaturedProjectsIntroSection />
      <FeaturedProjectsGridSection />
      <FaqSection />
      <MeaningfulCtaSection />
    </main>
  );
}