import SectionIntro from "@/shared/components/SectionIntro/SectionIntro";
import { FEATURED_PROJECTS_INTRO } from "@/domains/featured-projects/constants/featuredProjects";

export default function FeaturedProjectsIntroSection() {
  return (
    <section className="w-full bg-[#FFFFFF] pt-12 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <SectionIntro {...FEATURED_PROJECTS_INTRO} divider headingTone="ink" centerOnMobile descriptionLeft />
      </div>
    </section>
  );
}
