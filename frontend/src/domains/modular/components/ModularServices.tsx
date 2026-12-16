import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { services } from "../constants/home";
import { MODULAR_SPLIT } from "../constants/styles";

export default function ModularServices() {
  return (
    <section
      id="services"
      className="bg-[#f6f3ee] py-9 md:py-[5vw]"
    >
      <div className="mx-auto w-[90%] md:w-[87.5%]">
        <div className={cn(MODULAR_SPLIT, "items-center text-center md:mb-[5vw] md:items-center md:text-left")}>
          <div>
            <Typography
              as="span"
              variant="label-12"
              className="mb-[1.75em] block text-[#960e36] uppercase"
            >
              Our Services
            </Typography>
            <Typography
              as="h2"
              variant="heading-56-tight"
              className="text-[#292a27]"
            >
              Interiors Made for
              <br className="hidden md:inline" /> The Way You Live
            </Typography>
          </div>
          <div className="w-full md:w-[40%]">
            <Typography as="p" variant="body-18" className="text-[#706f69]">
              From a single room to a complete transformation, we create interiors
              that balance beautiful design with everyday living. Explore tailored
              solutions for your home, workspace and everything in between.
            </Typography>
            <a
              href="#estimate"
              className="mt-[2em] inline-block border-b border-transparent pb-[2px] leading-none text-[#292a27] transition-[border-color] duration-200 hover:border-current"
            >
              <Typography
                as="span"
                variant="label-14-upper"
                className="text-inherit"
              >
                Book a design consultation →
              </Typography>
            </a>
          </div>
        </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-1.5">
        {services.map(({ name, copy, asset }) => (
          <article
            key={name}
            className="relative grid aspect-[1.92] items-end text-center text-white sm:text-right"
          >
            <Image
              fill
              src={`/images/modular/${asset}`}
              alt=""
              sizes="(max-width: 48rem) 92vw, 44vw"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_30%,rgba(0,0,0,0.78)_100%)]"
            />
            <div className="relative z-10 px-3 py-[0.65rem] sm:px-[2vw] sm:py-[1.3vw]">
              <Typography
                as="h3"
                variant="title-24-regular"
                className="text-inherit"
              >
                {name}
              </Typography>
              <Typography
                as="p"
                variant="body-14-light"
                className="mt-[0.1rem] text-white sm:mt-[1.08em]"
              >
                {copy}
              </Typography>
            </div>
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}
