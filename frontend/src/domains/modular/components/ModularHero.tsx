import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  Layers,
  PanelsLeftBottom,
  PanelsTopLeft,
} from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { MODULAR_BUTTON, MODULAR_OUTLINE } from "../constants/styles";

const BENEFITS = [
  { icon: PanelsLeftBottom, label: "Tailored to Your Space" },
  { icon: Layers, label: "Quality Materials" },
  { icon: PanelsTopLeft, label: "Design-Led Solutions" },
  { icon: CircleCheck, label: "End-to-End Execution" },
] as const;

export default function ModularHero() {
  return (
    <>
      <section className="relative flex min-h-136 flex-col items-start justify-between gap-6 overflow-hidden bg-[#30281e] px-8 pt-[7.75rem] pb-10 text-white md:flex-row md:items-center md:gap-[clamp(2rem,4vw,5rem)] md:px-[4%] md:pt-[6.5rem] md:pb-14 lg:min-h-[51vw] lg:px-[6.25vw] lg:pt-[clamp(8.5rem,16.5vw,19rem)] lg:pb-[clamp(3.5rem,6vw,7rem)]">
        <Image
          src="/images/modular/hero-mobile.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center md:hidden"
        />
        <Image
          src="/images/modular/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] hidden bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.45)_55%,rgba(0,0,0,0.2)_100%)] md:block"
        />
        <div className="relative z-10 w-full text-left md:w-auto">
          <Typography
            as="span"
            variant="meta-12"
            className="mb-[0.875rem] block font-normal text-[clamp(0.75rem,0.25vw+0.62rem,0.811875rem)] leading-[1.1085] tracking-[0.09rem] text-white uppercase md:mb-[clamp(0.875rem,1.17vw,1.4069rem)] md:font-semibold"
          >
            Modular Interiors
          </Typography>
          <Typography
            as="h1"
            variant="hero"
            className="font-semibold text-[clamp(3rem,1.34vw+2.665rem,4.395rem)] leading-[1.3435] tracking-normal text-inherit uppercase md:leading-[1.2841]"
          >
            Designed around{" "}
            <br className="hidden md:inline" />
            you. Built for living.
          </Typography>
          <Typography
            as="p"
            variant="h3"
            className="mt-[1.25rem] mb-[1.5rem] max-w-[42.1225rem] font-light text-[clamp(0.875rem,0.3vw+0.81rem,1.2175rem)] leading-[1.55] tracking-normal text-white/90 md:my-[clamp(1.5rem,2vw,2rem)] md:mb-[clamp(3rem,4vw,4rem)] md:font-medium md:leading-[1.6] md:text-white"
          >
            Thoughtfully crafted modular interiors that bring together
            functionality, refined aesthetics and everyday comfort.
          </Typography>
          <div className="grid w-full grid-cols-2 gap-3 md:flex md:w-auto md:flex-wrap md:justify-start">
            <Link
              className={cn(
                MODULAR_BUTTON,
                "relative min-h-11 min-w-0 justify-center px-3 py-[0.75rem] md:min-w-[12.5rem] md:px-[1.5em] md:py-[0.8em]"
              )}
              href="/modular/contact-us"
            >
              <Typography
                as="span"
                variant="body-15"
                className="-translate-x-[0.375rem] text-center font-normal text-[0.8125rem] text-inherit md:font-medium md:text-[clamp(0.8125rem,0.13vw+0.78rem,0.9375rem)]"
              >
                Contact Us
              </Typography>
              <ArrowRight
                aria-hidden="true"
                className="absolute top-1/2 right-[0.75rem] size-[1.125rem] -translate-y-1/2 shrink-0 md:right-[1rem]"
                strokeWidth={1.75}
              />
            </Link>
            <a
              className={cn(
                MODULAR_OUTLINE,
                "min-h-11 min-w-0 justify-center bg-white/10 px-3 py-[0.75rem] md:min-w-[12.5rem] md:bg-transparent md:px-[1.5em] md:py-[0.8em]"
              )}
              href="#services"
            >
              <Typography
                as="span"
                variant="body-15"
                className="text-center font-normal text-[0.75rem] whitespace-nowrap text-inherit md:font-medium md:text-[clamp(0.8125rem,0.13vw+0.78rem,0.9375rem)]"
              >
                Explore Our Solutions
              </Typography>
            </a>
          </div>
        </div>
        <aside className="relative z-10 w-full max-w-none shrink-0 bg-white/95 p-7 text-left text-[#292a27] backdrop-blur-[1.65rem] md:mx-0 md:w-[37%] md:max-w-[26.375rem] lg:mt-[1.5rem] lg:min-h-[18.425rem] lg:w-[26.375rem] xl:px-8 xl:py-8">
          <Typography
            as="span"
            variant="label-12"
            className="mb-[0.75rem] block font-medium text-[0.6875rem] tracking-[0.12rem] text-[#666a58] uppercase md:mb-[1em] md:text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)]"
          >
            Tattva Modular
          </Typography>
          <Typography
            as="h2"
            variant="title-24"
            className="font-semibold text-[clamp(1.25rem,0.3vw+1.15rem,1.5rem)] leading-[1.25] text-inherit"
          >
            Have a project in mind?
          </Typography>
          <Typography
            as="p"
            variant="body-15"
            className="mt-[0.625rem] mb-[1.5rem] font-light text-[clamp(0.875rem,0.1vw+0.84rem,0.9375rem)] leading-[1.55] text-[#706f69] md:my-[0.65em] md:mb-[1.6em] md:font-normal"
          >
            Let’s plan it together. Share your requirements and our team will
            help you explore the right modular solution.
          </Typography>
          <a className={cn(MODULAR_BUTTON, "w-full bg-[#292a27] py-[0.85rem]")} href="#estimate">
            <Typography
              as="span"
              variant="body-15"
              className="font-medium text-[0.875rem] text-inherit md:text-[0.9375rem]"
            >
              Get Free Estimate →
            </Typography>
          </a>
        </aside>
      </section>

      <ul className="grid grid-cols-2 gap-4 border-b border-[#ddd7ce] bg-white px-[5%] py-[1.4rem] text-[0.85rem] md:flex md:items-center md:justify-between md:py-[2.05vw] md:pr-[16%] md:pl-[6.8%] md:text-[1em]">
        {BENEFITS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-[1em]">
            <Icon aria-hidden="true" className="size-[1.25em] shrink-0 text-[#ae1744]" />
            <Typography as="span" variant="body-16" className="text-inherit">
              {label}
            </Typography>
          </li>
        ))}
      </ul>
    </>
  );
}
