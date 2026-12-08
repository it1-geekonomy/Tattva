import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";
import s from "../modular.module.css";

export default function ModularVisitBanner() {
  return (
    <section className={s.visit}>
      <div className={s.wrap}>
        <Typography
          as="span"
          variant="tattva-label"
          className="inline-flex items-center gap-3 uppercase text-[#fcfbf8]"
        >
          <span className="text-[#b9ad9f]">06</span>
          <span
            aria-hidden="true"
            className="inline-block h-3 w-px bg-[#fcfbf8]/50"
          />
          <span>Experience Centre &amp; Factory</span>
        </Typography>
        <Typography as="h2" variant="tattva-number" className="text-inherit">
          Experience the details.
          <br /> Discover the craft.
        </Typography>
        <Typography
          as="p"
          variant="tattva-editorial-inclusion-15"
          className="text-inherit"
        >
          See the textures. Explore the finishes.
          <br />
          Find what feels like home.
        </Typography>
        <a className={s.button} href="#estimate">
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
          variant="tattva-editorial-draft-pricing-disclaimer-12"
          className="text-inherit"
        >
          Visit details and location to be confirmed.
        </Typography>
      </div>
    </section>
  );
}
