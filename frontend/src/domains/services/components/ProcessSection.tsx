import Image from "next/image";
import Typography from "@/lib/Typography";
import ProcessSteps from "@/shared/components/ProcessSteps/ProcessSteps";
import { PROCESS_SECTION, PROCESS_STEPS } from "@/domains/services/constants/services";

export default function ProcessSection() {
  const { eyebrow, heading, sketch } = PROCESS_SECTION;

  return (
    <section className="w-full bg-[#FFFFFF] pt-16 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-x-8">
          <div className="flex flex-col gap-3 md:col-span-6 lg:col-span-5">
            <Typography
              variant="body-lg"
              className="text-center font-medium text-[#AC2A4E] uppercase md:text-left"
            >
              {eyebrow}
            </Typography>
            <Typography
              variant="section"
              as="h2"
              className="text-center font-medium text-[#0B0B0B] md:text-left"
            >
              {heading}
            </Typography>
          </div>
          <div className="relative aspect-[482/223] w-3/4 justify-self-center md:col-span-5 md:col-start-8 md:w-full lg:col-span-4 lg:col-start-9">
            <Image
              src={sketch.src}
              alt={sketch.alt}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 75vw"
              className="object-contain"
            />
          </div>
        </div>

        <div className="mt-12 lg:mt-21">
          <ProcessSteps steps={PROCESS_STEPS} />
        </div>
      </div>
    </section>
  );
}
