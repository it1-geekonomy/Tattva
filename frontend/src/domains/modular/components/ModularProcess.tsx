import type { LucideIcon } from "lucide-react";
import {
  CheckCheck,
  Factory,
  MessageSquare,
  Palette,
  PencilRuler,
} from "lucide-react";
import Typography from "@/lib/Typography";
import { steps, type ProcessStep } from "../constants/home";

const PROCESS_ICONS: Record<ProcessStep["id"], LucideIcon> = {
  consultation: MessageSquare,
  design: PencilRuler,
  materials: Palette,
  manufacturing: Factory,
  installation: CheckCheck,
};

export default function ModularProcess() {
  return (
    <section
      id="process"
      className="mt-0 bg-[#67182e] py-14 text-white md:py-[6.65vw]"
    >
      <div className="mx-auto w-[90%] md:w-[74%]">
        <Typography
          as="span"
          variant="label-12"
          className="mb-[1.2em] block text-inherit uppercase"
        >
          Our Process
        </Typography>
        <Typography
          as="h2"
          variant="heading-44"
          className="font-bold leading-[1.12] tracking-[-0.88px] text-inherit"
        >
          A Simple, Seamless Journey
        </Typography>
      </div>
      <ol className="relative mx-auto mt-8 flex w-[90%] flex-col gap-6 text-left md:mt-[4.5vw] md:w-[min(85%,102rem)] md:flex-row md:justify-between md:gap-0 md:text-center md:before:absolute md:before:top-[clamp(1.75rem,2.16vw,2.6rem)] md:before:right-[8%] md:before:left-[8%] md:before:h-px md:before:bg-[#c4a3aa] md:before:content-['']">
        {steps.map(({ id, title, description }, i) => {
          const Icon = PROCESS_ICONS[id];
          return (
            <li
              key={id}
              className="relative min-h-14 w-full pl-[4.75rem] not-last:before:absolute not-last:before:top-[1.75rem] not-last:before:-bottom-[3.25rem] not-last:before:left-[1.75rem] not-last:before:w-px not-last:before:-translate-x-1/2 not-last:before:bg-[#c4a3aa] not-last:before:content-[''] md:min-h-0 md:w-[18%] md:pl-0 md:not-last:before:hidden"
            >
              <span className="absolute top-0 left-0 z-[1] m-0 grid aspect-square w-[clamp(3.5rem,4.32vw,5.2rem)] place-items-center rounded-full bg-[#fcfaf7] md:relative md:mx-auto md:mb-[1.25em]">
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-[clamp(1.25rem,1.45vw,1.65rem)] text-[#ae1744]"
                />
              </span>
              <Typography
                as="span"
                variant="label-12"
                className="mb-[0.25rem] block text-white/75 uppercase md:mb-[0.65em]"
              >
                0{i + 1}
              </Typography>
              <Typography
                as="h3"
                variant="body-16"
                className="text-[1em] font-semibold text-white"
              >
                {title}
              </Typography>
              <Typography
                as="p"
                variant="caption-13"
                className="mx-auto mt-[0.7em] max-w-[10.375rem] font-normal text-[clamp(0.75rem,0.0625vw+0.73rem,0.8125rem)] leading-[1.6254] tracking-normal text-white/60"
              >
                {description}
              </Typography>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
