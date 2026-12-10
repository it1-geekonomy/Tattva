import type { ReactNode } from "react";
import Typography from "@/lib/Typography";
import { packages } from "../constants/home";
import { MODULAR_WRAP } from "../constants/styles";
import PricingCard from "./PricingCard";

export type ModularPricingProps = {
  disclaimer?: ReactNode;
};

export default function ModularPricing({ disclaimer }: ModularPricingProps) {
  return (
    <section
      id="pricing"
      className="bg-[#f6f3ee] py-14 text-center md:py-[9.7vw]"
    >
      <div className={MODULAR_WRAP}>
        <Typography
          as="span"
          variant="label-12"
          className="mb-[1.2em] block text-[#595e49] uppercase"
        >
          Pricing
        </Typography>
        <Typography
          as="h2"
          variant="heading-44"
          className="font-bold leading-[1.12] tracking-[-0.88px] text-inherit"
        >
          Transparent Pricing, Built Around You
        </Typography>
        <Typography
          as="p"
          variant="body-16"
          className="mx-auto mt-4 mb-8 w-full max-w-2xl text-[#706f69] md:mt-[1.2em] md:mb-[4.4em]"
        >
          Explore modular solutions designed around your space, material
          preferences and requirements. Get a clearer understanding of your
          project before you begin.
        </Typography>
        <div className="mx-auto grid w-full max-w-lg grid-cols-1 items-center gap-6 text-left lg:max-w-none lg:grid-cols-[1fr_1.44fr_1fr] lg:gap-5 xl:gap-[2vw]">
          {packages.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </div>
        {disclaimer ? (
          <div className="mx-auto mt-10 max-w-2xl">
            <Typography
              as="p"
              variant="caption-12"
              className="text-[#706f69]"
            >
              {disclaimer}
            </Typography>
          </div>
        ) : null}
      </div>
    </section>
  );
}
