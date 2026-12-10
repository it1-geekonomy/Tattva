import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { services } from "../constants/home";
import { MODULAR_SPLIT } from "../constants/styles";

export default function ModularServices() {
  return (
    <section
      id="services"
      className="bg-[#f6f3ee] py-14 md:pt-[9.5vw] md:pb-[9vw]"
    >
      <div className="mx-auto w-[90%] md:w-[min(87.5%,105rem)]">
        <div className={cn(MODULAR_SPLIT, "md:mb-[5vw] md:items-center")}>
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
              variant="heading-56"
              className="leading-[1.12] text-[#292a27]"
            >
              Interiors Made for
              <br className="hidden md:inline" /> The Way You Live
            </Typography>
          </div>
          <div className="w-full max-w-full md:max-w-[40%]">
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
                variant="label-14"
                className="leading-none text-inherit uppercase"
              >
                Book a design consultation →
              </Typography>
            </a>
          </div>
        </div>

      <div className="grid grid-cols-1 gap-[0.15rem] min-[40rem]:grid-cols-2 min-[40rem]:gap-[0.125rem]">
        {services.map(({ name, copy, asset }) => (
          <article
            key={name}
            className="relative grid aspect-[1.92] items-end text-left text-white min-[40rem]:text-right"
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
            <div className="relative z-10 px-3 py-[0.65rem] min-[40rem]:px-[2vw] min-[40rem]:py-[1.3vw]">
              <Typography
                as="h3"
                variant="title-24"
                className="text-inherit max-[40rem]:text-base max-[40rem]:leading-[1.2]"
              >
                {name}
              </Typography>
              <Typography
                as="p"
                variant="body-16"
                className="mt-[0.1rem] text-white max-[40rem]:text-xs max-[40rem]:leading-[1.25] min-[40rem]:mt-[0.8em]"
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
