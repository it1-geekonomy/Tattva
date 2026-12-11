import { notFound } from "next/navigation";
import PortfolioDetailBanner from "@/shared/components/portfolio/PortfolioDetailBanner";
import ProjectDetailsSplit from "@/shared/components/portfolio/ProjectDetailsSplit";
import ProjectGallery from "@/shared/components/portfolio/ProjectGallery";
import ProjectNarrative from "@/shared/components/portfolio/ProjectNarrative";
import ProjectOverview from "@/shared/components/portfolio/ProjectOverview";
import ProjectSpaces from "@/shared/components/portfolio/ProjectSpaces";
import RelatedProjects from "@/shared/components/portfolio/RelatedProjects";
import {
  getPortfolioProject,
  getRelatedPortfolioProjects,
} from "../const/portfolio";

interface PortfolioDetailContentProps {
  params: Promise<{ slug: string }>;
}

/** Reads the URL slug inside Suspense so the outer page shell stays shareable. */
export default async function PortfolioDetailContent({
  params,
}: PortfolioDetailContentProps) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);
  if (!project?.detail) notFound();

  const { detail } = project;
  const relatedProjects = getRelatedPortfolioProjects(
    project.slug,
    detail.relatedSlugs,
  );

  return (
    <>
      <PortfolioDetailBanner {...detail.banner} />
      <ProjectOverview {...detail.overview} />
      <ProjectGallery {...detail.gallery} />
      <ProjectNarrative {...detail.narrative} />
      <ProjectSpaces {...detail.spaces} />
      <ProjectDetailsSplit {...detail.details} />
      <RelatedProjects projects={relatedProjects} />
    </>
  );
}
