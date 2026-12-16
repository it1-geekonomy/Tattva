import { notFound } from "next/navigation";
import Image from "next/image";
import Typography from "@/lib/Typography";
import SectionIntro from "@/shared/components/SectionIntro/SectionIntro";
import InfoStatList from "@/shared/components/InfoStatList/InfoStatList";
import ImageMosaic from "@/shared/components/ImageMosaic/ImageMosaic";
import ContentBlock from "@/shared/components/ContentBlock/ContentBlock";
import CtaBanner from "@/shared/components/CtaBanner/CtaBanner";
import {
  PROJECT_CTA_BANNER,
  getFeaturedProject,
} from "@/domains/featured-projects/constants/featuredProjects";

/** Reads the URL slug inside Suspense so the page shell stays shareable. */
export default async function ProjectDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getFeaturedProject(slug);
  if (!project?.detail) notFound();
  const { detail } = project;

  return (
    <>
      <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-24">
        <div className="w-full px-3 lg:px-[6.25vw]">
          <SectionIntro heading={detail.overviewHeading} description={detail.overview} divider headingTone="ink" centerOnMobile descriptionLeft />
        </div>
      </section>

      <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-24">
        <div className="flex w-full flex-col gap-5 px-3 lg:gap-20 lg:px-[6.25vw]">
          <div className="flex flex-col gap-2 border-l-2 border-[#AC2A4E] pl-5 lg:pl-7">
            <Typography variant="project" as="h2" className="text-left font-medium text-[#000000]">
              {project.title}
            </Typography>
            <div className="flex items-center gap-2 opacity-56">
              <Image src="/images/featured-projects/icons/location-dark.png" alt="" aria-hidden="true" width={12} height={15} className="h-3.75 w-3 shrink-0" />
              <Typography variant="h3" as="p" className="text-left font-medium text-[#000000]">
                {project.location}
              </Typography>
            </div>
          </div>
          <InfoStatList stats={detail.stats} />
          <ImageMosaic main={detail.mainImage} images={detail.gallery} />
        </div>
      </section>

      <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-28">
        <div className="w-full px-3 lg:px-[6.25vw]">
          <ContentBlock {...detail.philosophy} centerOnMobile bodyLeft />
        </div>
      </section>

      <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-24">
        <div className="w-full px-3 lg:px-[6.25vw]">
          <CtaBanner {...PROJECT_CTA_BANNER} />
        </div>
      </section>
    </>
  );
}
