import { Fragment, type ReactNode } from "react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { packages } from "../constants/home";
import s from "../modular.module.css";
import PricingCard from "./PricingCard";

export type ModularPricingProps = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  eyebrowClassName?: string;
  headingClassName?: string;
  disclaimer?: ReactNode | readonly string[];
};

export default function ModularPricing({
  eyebrow = "Pricing",
  heading = "Transparent Pricing, Built Around You",
  description = "Explore modular solutions designed around your space, material preferences and requirements. Get a clearer understanding of your project before you begin.",
  eyebrowClassName,
  headingClassName,
  disclaimer,
}: ModularPricingProps) {
  return (
    <section id="pricing" className={`${s.page} ${s.pricing}`}>
      <div className={s.wrap}>
        <Typography
          as="span"
          variant="tattva-label"
          className={cn("block uppercase text-inherit", eyebrowClassName)}
        >
          {eyebrow}
        </Typography>
        <Typography
          as="h2"
          variant="tattva-display-mobile"
          className={cn(
            "font-bold leading-[1.12] tracking-[-0.88px] text-inherit",
            headingClassName,
          )}
        >
          {heading}
        </Typography>
        <Typography as="p" variant="tattva-body-small" className="text-inherit">
          {description}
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
              {Array.isArray(disclaimer)
                ? disclaimer.map((line, index) => (
                    <Fragment key={line}>
                      {index > 0 && <br />}
                      {line}
                    </Fragment>
                  ))
                : disclaimer}
            </Typography>
          </div>
        ) : null}
      </div>
    </section>
  );
}
