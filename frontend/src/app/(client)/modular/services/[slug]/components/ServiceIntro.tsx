import { useId } from "react";
import Typography from "@/lib/Typography";

export interface ServiceIntroProps {
  eyebrow: string;
  headingLines: readonly string[];
  paragraphs: readonly string[];
}

export default function ServiceIntro({
  eyebrow,
  headingLines,
  paragraphs,
}: ServiceIntroProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="bg-white px-3 py-6 sm:px-6 sm:py-12 lg:px-[6.25vw] lg:py-20"
    >
      <div className="grid gap-2 text-center md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-10 md:text-left lg:gap-16">
        <div className="min-w-0">
          <Typography
            as="p"
            variant="overline"
            className="pb-2 text-[#AC2A4E] md:pb-4"
          >
            {eyebrow}
          </Typography>
          <Typography
            id={headingId}
            as="h2"
            variant="heading-56"
            className="text-[#292725]"
          >
            {headingLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </Typography>
        </div>
        <div className="flex min-w-0 flex-col gap-3 md:gap-4">
          {paragraphs.map((paragraph) => (
            <Typography
              key={paragraph}
              as="p"
              variant="body-18"
              className="text-[#494949]"
            >
              {paragraph}
            </Typography>
          ))}
        </div>
      </div>
    </section>
  );
}
