import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { MODULAR_BUTTON, MODULAR_WRAP } from "../constants/styles";

export default function ModularVisitBanner() {
  return (
    <section className="relative min-h-[28.6vw] overflow-hidden bg-[#37352e] py-9 text-white md:py-[4.5vw]">
      <Image
        src="/images/modular/visit.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.45)_55%,rgba(0,0,0,0.2)_100%)]"
      />
      <div className={cn(MODULAR_WRAP, "relative z-10 text-center md:text-left")}>
        <Typography
          as="span"
          variant="label-12"
          className="mb-[1.2em] inline-flex items-center justify-center gap-3 text-[#fcfbf8] uppercase md:justify-start"
        >
          <span className="text-[#b9ad9f]">06</span>
          <span
            aria-hidden="true"
            className="inline-block h-3 w-px bg-[#fcfbf8]/50"
          />
          <span>Experience Centre &amp; Factory</span>
        </Typography>
        <Typography as="h2" variant="display-48" className="text-inherit">
          Experience the details.
          <br /> Discover the craft.
        </Typography>
        <Typography
          as="p"
          variant="body-15"
          className="my-[1.6em] text-[#e3e0d9]"
        >
          See the textures. Explore the finishes.
          <br />
          Find what feels like home.
        </Typography>
        <a
          className={cn(MODULAR_BUTTON, "bg-[#fcfaf7] text-[#292a27]")}
          href="#estimate"
        >
          <Typography
            as="span"
            variant="body-xl"
            className="inline-flex items-center gap-4 text-inherit"
          >
            <span>Enquire about a visit</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-5 shrink-0"
              strokeWidth={1.5}
            />
          </Typography>
        </a>
        <Typography
          as="p"
          variant="caption-12"
          className="my-[1.6em] text-[#e3e0d9]"
        >
          Visit details and location to be confirmed.
        </Typography>
      </div>
    </section>
  );
}
