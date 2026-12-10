import Typography from "@/lib/Typography";

export interface ProjectNarrativeProps {
  eyebrow: string;
  heading: string;
  description: string;
  headingId?: string;
}

/** Shared 5-column asymmetric text split (2 cols eyebrow+heading, 3 cols body). */
export function ProjectSplitCopy({
  eyebrow,
  heading,
  description,
  headingId,
}: ProjectNarrativeProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:items-start lg:gap-x-18">
      <div className="min-w-0 lg:col-span-2">
        <Typography
          as="p"
          variant="body-lg"
          className="pb-2 font-semibold leading-[1.333] tracking-[0.133em] text-[#AC2A4E] uppercase"
        >
          {eyebrow}
        </Typography>
        <Typography
          id={headingId}
          as="h2"
          variant="display-2xl"
          className="font-medium leading-[1.22] tracking-normal text-[#494949]"
        >
          {heading}
        </Typography>
      </div>

      <Typography
        as="p"
        variant="tattva-title-compact"
        className="font-normal leading-[1.78] tracking-normal text-[#494949] lg:col-span-3"
      >
        {description}
      </Typography>
    </div>
  );
}

/** Full-width warm cream narrative band (e.g. Design Philosophy). */
export default function ProjectNarrative({
  headingId = "project-narrative-heading",
  ...props
}: ProjectNarrativeProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="w-full bg-[#FAF7F2] px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-24"
    >
      <ProjectSplitCopy headingId={headingId} {...props} />
    </section>
  );
}
