import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { projects } from "../constants/home";
import {
  MODULAR_NOTE,
  MODULAR_SPLIT,
  MODULAR_THREE,
} from "../constants/styles";

export default function ModularPortfolio() {
  return (
    <section
      id="portfolio"
      className="py-9 md:py-[5vw]"
    >
      <div className="mx-auto w-[90%] md:w-[87.5%]">
        <div className={cn(MODULAR_SPLIT, "items-center text-center md:items-end md:text-left")}>
          <div>
            <Typography
              as="span"
              variant="label-12"
              className="mb-[1.2em] block text-[#595e49] uppercase"
            >
              Our Work
            </Typography>
            <Typography
              as="h2"
              variant="heading-44"
              className="text-inherit"
            >
              Spaces Designed Around
              <br /> Living
            </Typography>
            <Typography
              as="p"
              variant="body-16"
              className="mx-auto mt-[1.4em] max-w-xl text-[#706f69] md:mx-0"
            >
              Explore modular spaces shaped by thoughtful planning, functional
              design and attention to detail.
            </Typography>
          </div>
          <a href="#estimate" className="text-[#484d39]">
            <Typography as="span" variant="label-14" className="text-inherit">
              Start Your Project →
            </Typography>
          </a>
        </div>

        <div className={MODULAR_THREE}>
          {projects.map(({ name, category, asset }) => {
            const imageSrc = `/images/modular/${asset}.webp`;
            return (
              <article key={name}>
                <div className="relative aspect-[452/338] w-full overflow-hidden">
                  <Image
                    src={imageSrc}
                    alt={name}
                    fill
                    sizes="(max-width: 48rem) 92vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-[1.3em] flex items-start justify-between gap-4">
                  <div>
                    <Typography
                      as="span"
                      variant="label-12"
                      className="mb-[0.65em] block text-[#9a8d7d] uppercase"
                    >
                      {category}
                    </Typography>
                    <Typography
                      as="h3"
                      variant="body-18"
                      className="font-bold leading-[1.5556] tracking-[-0.02em] text-inherit"
                    >
                      {name}
                    </Typography>
                  </div>
                  <a
                    className="shrink-0 text-[#484d39]"
                    href={imageSrc}
                    aria-label={`View ${name}`}
                  >
                    <Typography
                      as="span"
                      variant="label-14"
                      className="text-inherit"
                    >
                      View Project →
                    </Typography>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <Typography
          as="p"
          variant="caption-13"
          className={MODULAR_NOTE}
        >
          Portfolio projects shown are representative examples. Project names
          and imagery may be replaced with verified client projects.
        </Typography>
      </div>
    </section>
  );
}
