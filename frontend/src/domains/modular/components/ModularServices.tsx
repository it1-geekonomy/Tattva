import Image from "next/image";
import Link from "next/link";
import Typography, { type TypographyVariant } from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { services } from "../constants/home";
import { MODULAR_SPLIT } from "../constants/styles";

export interface ModularServiceCardsProps {
  className?: string;
  titleVariant?: TypographyVariant;
  titleClassName?: string;
  descriptionVariant?: TypographyVariant;
  descriptionClassName?: string;
}

/** Responsive 2-column service card grid with bottom gradient overlay. */
export function ModularServiceCards({
  className,
  titleVariant = "title-24-regular",
  titleClassName = "font-medium text-inherit",
  descriptionVariant = "body-14-light",
  descriptionClassName = "mt-[0.1rem] font-normal text-white sm:mt-[1.08em]",
}: ModularServiceCardsProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-1.5",
        className,
      )}
    >
      {services.map(({ name, copy, asset, alt, href }) => (
        <Link
          key={href}
          href={href}
          aria-label={name}
          className="group relative isolate grid aspect-[1.92] min-w-0 items-end overflow-hidden bg-tattva-ink text-center text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:text-right"
        >
          <Image
            fill
            src={`/images/modular/${asset}`}
            alt={alt}
            sizes="(max-width: 48rem) 92vw, 44vw"
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_30%,rgba(0,0,0,0.78)_100%)]"
          />
          <div className="relative z-10 min-w-0 px-3 py-[0.65rem] sm:px-[2vw] sm:py-[1.3vw]">
            <Typography
              as="h3"
              variant={titleVariant}
              className={titleClassName}
            >
              {name}
            </Typography>
            <Typography
              as="p"
              variant={descriptionVariant}
              className={descriptionClassName}
            >
              {copy}
            </Typography>
          </div>
        </Link>
      ))}
    </div>
  );
}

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

        <ModularServiceCards />
      </div>
    </section>
  );
}
