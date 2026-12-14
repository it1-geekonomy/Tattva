import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import { CUSTOM_PLAN } from "../const/customplan";

export default function CustomPlan() {
  return (
    <section
      aria-labelledby="custom-plan-heading"
      className="bg-white px-3 md:pt-8 pb-8 sm:px-6 sm:pb-12 lg:px-[6.25vw] lg:pb-24"
    >
      <div className="border-t border-[#DBD6D3] pt-8 sm:pt-12 lg:pt-24">
        <div className="grid items-center gap-6 sm:gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16 xl:gap-24">
          <div className="flex min-w-0 flex-col items-center text-center md:items-start md:text-left">
            <Typography
              as="p"
              variant="overline"
              className="pb-2 leading-[1.5] tracking-normal text-[#AC2A4E] sm:pb-4"
            >
              {CUSTOM_PLAN.eyebrow}
            </Typography>

            <Typography
              id="custom-plan-heading"
              as="h2"
              variant="heading-44"
              className="pb-3 font-medium leading-[1.35] text-[#494949] sm:pb-6"
            >
              {CUSTOM_PLAN.title}
            </Typography>

            <Typography
              as="p"
              variant="label-14"
              className="max-w-lg pb-4 font-normal leading-[1.85] text-[#706C6B] sm:pb-8"
            >
              {CUSTOM_PLAN.description}
            </Typography>

            <div className="flex justify-center md:justify-start">
              <Link
                href={CUSTOM_PLAN.ctaHref}
                className="inline-flex items-center justify-center gap-4 bg-[#AC2A4E] px-5 py-3 sm:px-7 sm:py-4 text-white transition-colors duration-200 hover:bg-[#8E203F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AC2A4E]"
              >
                <Typography
                  as="span"
                  variant="label-12"
                  className="text-center leading-[1.5] tracking-normal text-white uppercase"
                >
                  {CUSTOM_PLAN.ctaLabel}
                </Typography>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                />
              </Link>
            </div>

            <Typography
              as="p"
              variant="caption-12"
              className="pt-4 leading-[1.5] tracking-normal text-[#706C6B] uppercase sm:pt-8"
            >
              {CUSTOM_PLAN.tagline}
            </Typography>
          </div>

          <div className="relative aspect-[781/507] w-full min-w-0 overflow-hidden bg-[#F5F2EC]">
            <Image
              src={CUSTOM_PLAN.imageSrc}
              alt={CUSTOM_PLAN.imageAlt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
