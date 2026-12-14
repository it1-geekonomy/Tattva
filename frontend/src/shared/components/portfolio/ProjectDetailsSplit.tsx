import { Fragment } from "react";
import Image from "next/image";
import Typography from "@/lib/Typography";

export interface ProjectDetailsSplitProps {
  eyebrow: string;
  heading: string;
  paragraphs: readonly string[];
  image: {
    src: string;
    alt: string;
  };
}

/** Two-column project details band with a left photograph and right copy separated by hairlines. */
export default function ProjectDetailsSplit({
  eyebrow,
  heading,
  paragraphs,
  image,
}: ProjectDetailsSplitProps) {
  return (
    <section
      aria-labelledby="project-details-heading"
      className="w-full bg-[#FAF7F2] px-3 py-6 text-center sm:px-6 sm:py-12 md:text-left lg:px-[6.25vw] lg:py-24"
    >
      <div className="grid grid-cols-1 items-start gap-4 sm:gap-8 lg:grid-cols-2 lg:gap-11">
        <div className="relative aspect-16/10 w-full min-w-0 overflow-hidden bg-[#E8E2DA]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 44vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 xl:pr-1">
          <Typography as="p" variant="body-16" className="pb-2 font-semibold tracking-[0.13em] text-[#AC2A4E] uppercase">
            {eyebrow}
          </Typography>

          <Typography
            id="project-details-heading"
            as="h2"
            variant="display-48"
            className="pb-3 sm:pb-4 font-medium text-[#494949] lg:pb-4 xl:pr-5"
          >
            {heading}
          </Typography>

          <div className="flex flex-col gap-3 sm:gap-4 lg:gap-5">
            {paragraphs.map((paragraph, index) => (
              <Fragment key={paragraph}>
                {index > 0 && <hr className="border-t border-[#DEDAD1]" />}
                <Typography
                  as="p"
                  variant="title-24"
                  className="font-normal leading-[1.78] text-[#494949]"
                >
                  {paragraph}
                </Typography>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
