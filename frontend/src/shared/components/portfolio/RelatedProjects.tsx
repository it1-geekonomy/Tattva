import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import PortfolioCard, { type PortfolioCardProps } from "./PortfolioCard";

export interface RelatedProjectItem extends PortfolioCardProps {
  id: string;
}

export interface RelatedProjectsProps {
  eyebrow?: string;
  heading?: string;
  projects: readonly RelatedProjectItem[];
  ctaLabel?: string;
  ctaHref?: string;
}

/** Three-column related projects section with a link back to the main portfolio page. */
export default function RelatedProjects({
  eyebrow = "MORE FROM THE PORTFOLIO",
  heading = "Related projects",
  projects,
  ctaLabel = "Explore the portfolio",
  ctaHref = "/portfolio",
}: RelatedProjectsProps) {
  if (projects.length === 0) return null;

  return (
    <section
      aria-labelledby="related-projects-heading"
      className="w-full bg-white px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-24"
    >
      <Typography as="p" variant="overline" className="pb-3 text-[#AC2A4E]">
        {eyebrow}
      </Typography>

      <Typography
        id="related-projects-heading"
        as="h2"
        variant="display-2xl"
        className="pb-8 font-medium text-[#494949] lg:pb-10"
      >
        {heading}
      </Typography>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {projects.map(({ id, ...card }) => (
          <PortfolioCard key={id} {...card} />
        ))}
      </div>

      <div className="pt-8 lg:pt-10">
        <Link
          href={ctaHref}
          className="group inline-flex items-center gap-2 text-[#AC2A4E] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AC2A4E]"
        >
          <Typography
            as="span"
            variant="body-lg"
            className="font-medium text-[#AC2A4E]"
          >
            {ctaLabel}
          </Typography>
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            strokeWidth={1.75}
          />
        </Link>
      </div>
    </section>
  );
}
