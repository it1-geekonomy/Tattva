import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { MODULAR_BUTTON } from "../constants/styles";

export default function ModularVisitBanner() {
  return (
    <section className="relative min-h-[34.375rem] overflow-hidden bg-[#37352e] py-14 text-white md:pt-[6.25rem] md:pb-[7.3125rem]">
      <Image
        src="/images/modular/visit.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(18,18,11,0.75)_0%,rgba(18,18,11,0.42)_42%,rgba(18,18,11,0.05)_100%)]"
      />
      <div className="relative z-10 mx-auto w-[90%] text-center md:w-[84%] md:text-left xl:max-w-[88rem]">
        <Typography
          as="span"
          variant="label-12"
          className="mb-[1.375rem] inline-flex items-center justify-center gap-3 font-semibold text-[0.5625rem] leading-[0.84375rem] tracking-normal text-[#fcfbf8] uppercase md:justify-start"
        >
          <span className="border-r border-[#fcfbf8]/35 pr-3 text-[#b9ad9f]">
            06
          </span>
          <span>Experience Centre &amp; Factory</span>
        </Typography>
        <Typography
          as="h2"
          variant="display-48"
          className="font-light text-[clamp(1.75rem,1.6071vw+1.4286rem,3rem)] leading-[1.2] tracking-normal text-inherit"
        >
          Experience the details.
          <br /> Discover the craft.
        </Typography>
        <Typography
          as="p"
          variant="caption-12"
          className="mt-[1.3125rem] mb-8 font-normal text-[0.75rem] leading-[1.9] tracking-normal text-white/80"
        >
          See the textures. Explore the finishes.
          <br />
          Find what feels like home.
        </Typography>
        <a
          className={cn(
            MODULAR_BUTTON,
            "h-[3.0625rem] min-h-[3.0625rem] w-[13.125rem] justify-between bg-[#fcfbf8] px-[0.9375rem] py-0 text-[#292a27]"
          )}
          href="#estimate"
        >
          <Typography
            as="span"
            variant="body-16"
            className="inline-flex w-full items-center justify-between font-medium text-[1rem] leading-[0.981875rem] tracking-normal text-inherit"
          >
            <span>Enquire about a visit</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0"
              strokeWidth={1.5}
            />
          </Typography>
        </a>
        <Typography
          as="p"
          variant="caption-12"
          className="mt-[1.3125rem] mb-0 font-normal text-[0.5625rem] leading-[1.8] tracking-normal text-white/70"
        >
          Visit details and location to be confirmed.
        </Typography>
      </div>
      <Typography
        as="span"
        variant="caption-12"
        className="pointer-events-none absolute right-[1.875rem] bottom-[1.25rem] z-10 font-normal text-[0.4375rem] leading-[0.65625rem] tracking-normal text-white/75 uppercase"
      >
        REFERENCE PHOTOGRAPH · CENTRE IMAGERY AWAITED
      </Typography>
    </section>
  );
}
