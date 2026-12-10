import type { ReactNode } from "react";
import Typography from "@/lib/Typography";
import { packages } from "../constants/home";
import s from "../modular.module.css";
import PricingCard from "./PricingCard";

export type ModularPricingProps = {
  disclaimer?: ReactNode;
};

export default function ModularPricing({ disclaimer }: ModularPricingProps) {
  return (
    <section id="pricing" className={s.pricing}>
      <div className={s.wrap}>
        <Typography
          as="span"
          variant="tattva-label"
          className="block uppercase text-inherit"
        >
          Pricing
        </Typography>
        <Typography
          as="h2"
          variant="tattva-display-mobile"
          className="font-bold leading-[1.12] tracking-[-0.88px] text-inherit"
        >
          Transparent Pricing, Built Around You
        </Typography>
        <Typography as="p" variant="tattva-body-small" className="text-inherit">
          Explore modular solutions designed around your space, material
          preferences and requirements. Get a clearer understanding of your
          project before you begin.
        </Typography>
        <div className={s.packages}>
          {packages.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </div>
        {disclaimer ? (
          <div className={s.pricingDisclaimer}>
            <Typography
              as="p"
              variant="tattva-editorial-draft-pricing-disclaimer-12"
              className="text-inherit"
            >
              {disclaimer}
            </Typography>
          </div>
        ) : null}
      </div>
    </section>
  );
}
