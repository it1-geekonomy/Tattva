import Image from "next/image";
import {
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
      <section className="relative flex min-h-136 flex-col items-start justify-between gap-8 overflow-hidden bg-[#30281e] px-[5%] pt-24 pb-10 text-white md:flex-row md:items-center md:gap-[clamp(2rem,4vw,5rem)] md:px-[4%] md:pt-[6.5rem] md:pb-14 lg:min-h-[51vw] lg:px-[6.25vw] lg:pt-[clamp(8.5rem,16.5vw,19rem)] lg:pb-[clamp(3.5rem,6vw,7rem)]">
        <Image
          src="/images/modular/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[60%_center] md:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.45)_55%,rgba(0,0,0,0.2)_100%)]"
        />
        <div className="relative z-10 text-center md:text-left">
          <Typography
            as="span"
            variant="meta-12"
            className="mb-[clamp(0.875rem,1.17vw,1.4069rem)] block text-white uppercase"
          >
            Modular Interiors
          </Typography>
          <Typography
            as="h1"
            variant="hero"
            className="font-semibold leading-[1.2] tracking-normal text-inherit uppercase"
          >
            Designed around
            <br />
            you. Built for living.
          </Typography>
          <Typography
            as="p"
            variant="h3"
            className="my-4 mb-6 max-w-2xl leading-[1.6] text-white md:my-[clamp(1.5rem,2vw,2rem)] md:mb-[clamp(3rem,4vw,4rem)]"
          >
            Thoughtfully crafted modular interiors that bring together
            functionality, refined aesthetics and everyday comfort.
          </Typography>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <a
              className={cn(
                MODULAR_BUTTON,
                "min-h-9 px-[1.05em] py-[0.65em]"
              )}
              href="#estimate"
            >
              <Typography as="span" variant="body-xl" className="text-inherit">
                Get Free Estimate →
              </Typography>
            </a>
            <a
              className={cn(
                MODULAR_OUTLINE,
                "min-h-9 px-[1.05em] py-[0.65em]"
              )}
              href="#services"
            >
              <Typography as="span" variant="body-xl" className="text-inherit">
                Explore Our Solutions
              </Typography>
            </a>
          </div>
        </div>
        <aside className="relative z-10 mx-auto w-full max-w-sm shrink-0 bg-[#faf9f7] px-6 py-6 text-center text-[#292a27] md:mx-0 md:w-[37%] md:max-w-md md:text-left lg:w-[27%] xl:px-8 xl:py-8">
          <Typography
            as="span"
            variant="label-12"
            className="mb-[1em] block text-[#666a58] uppercase"
          >
            Tattva Modular
          </Typography>
          <Typography
            as="h2"
            variant="title-24"
            className="font-semibold text-inherit"
          >
            Have a project in mind?
          </Typography>
          <Typography
            as="p"
            variant="body-15"
            className="my-[0.65em] mb-[1.6em] text-[#706f69]"
          >
            Let’s plan it together. Share your requirements and our team will
            help you explore the right modular solution.
          </Typography>
          <a className={cn(MODULAR_BUTTON, "w-full bg-[#292a27]")} href="#estimate">
            <Typography as="span" variant="body-xl" className="text-inherit">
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
