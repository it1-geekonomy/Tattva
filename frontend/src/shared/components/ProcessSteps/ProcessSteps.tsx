import Image from "next/image";
import Typography from "@/lib/Typography";

export interface ProcessStep {
  id: number;
  title: string;
  description: string;
  icon: { src: string; alt: string };
}

interface ProcessStepsProps {
  steps: ProcessStep[];
}

/**
 * Steps with an icon circle, title and description. From 640px all steps sit
 * in one row joined by a thin line between neighbouring circles. On phones the
 * icon sits left of the text and a vertical line joins the circles like a
 * timeline.
 */
export default function ProcessSteps({ steps }: ProcessStepsProps) {
  return (
    <ol className="grid w-full grid-cols-1 gap-10 sm:grid-cols-4 sm:gap-x-6 lg:gap-x-8">
      {steps.map((step, index) => {
        const hasNext = index < steps.length - 1;

        return (
          <li
            key={step.id}
            className="relative flex flex-row items-start gap-4 sm:flex-col sm:items-center"
          >
            {/* Phones: vertical line down to the next circle. */}
            {hasNext && (
              <span
                aria-hidden="true"
                className="absolute top-18 -bottom-8 left-8 w-px bg-[#E0ABBA] sm:hidden"
              />
            )}

            {/* Tablet and desktop: one row, line between neighbouring circles. */}
            {hasNext && (
              <span
                aria-hidden="true"
                className="absolute top-12 left-[calc(50%+4rem)] hidden h-px w-[calc(100%-6.5rem)] bg-[#E0ABBA] sm:block lg:top-15 lg:left-[calc(50%+4.75rem)] lg:w-[calc(100%-7.5rem)]"
              />
            )}

            <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#E0ABBA] bg-[#FFF9F9] sm:size-24 lg:size-30">
              <div className="relative size-7 sm:size-10 lg:size-12">
                <Image src={step.icon.src} alt={step.icon.alt} fill sizes="48px" className="object-contain" />
              </div>
            </div>

            <div className="-mt-1.5 flex flex-col gap-1 sm:mt-0 sm:items-center sm:gap-4">
              <Typography
                variant="card"
                as="h3"
                className="text-left font-semibold text-[#3A3A3A] sm:text-center"
              >
                {step.title}
              </Typography>
              <Typography
                variant="body-xl"
                className="text-left font-normal text-[#4E4E4E96] sm:text-center"
              >
                {step.description}
              </Typography>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
