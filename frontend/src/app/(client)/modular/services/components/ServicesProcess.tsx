import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { steps as defaultSteps } from "../const/process";

export interface ServicesProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ServicesProcessProps {
  steps?: readonly ServicesProcessStep[];
  className?: string;
}

export default function ServicesProcess({
  steps = defaultSteps,
  className,
}: ServicesProcessProps) {
  return (
    <section
      aria-label="Our design process"
      className={cn(
        "bg-white px-3 py-5 sm:px-6 sm:py-12 lg:px-[6.25vw] lg:py-24",
        className,
      )}
    >
      <ol className="grid grid-cols-1 gap-1 sm:gap-7 md:grid-cols-3 md:gap-8 lg:gap-12">
        {steps.map(({ number, title, description }) => (
          <li
            key={number}
            className="border-t border-[#E5E1DC] px-6 py-4 transition-colors duration-300 sm:hover:bg-[#EAE5DC] sm:py-6"
          >
            <div className="flex items-baseline gap-3 pb-2 md:block md:pb-0">
              <Typography
                as="p"
                variant="display-48"
                className="shrink-0 text-[#910F33] md:pb-6"
              >
                {number}
              </Typography>
              <Typography
                as="h2"
                variant="title-24"
                className="text-tattva-body md:pb-6"
              >
                {title}
              </Typography>
            </div>
            <Typography
              as="p"
              variant="body-16"
              className="text-[#808080]"
            >
              {description}
            </Typography>
          </li>
        ))}
      </ol>
    </section>
  );
}
