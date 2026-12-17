import { Fragment, type ReactNode } from "react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { packages } from "../constants/home";
import PricingCard from "./PricingCard";

export type ModularPricingProps = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  eyebrowClassName?: string;
  headingClassName?: string;
  disclaimer?: ReactNode | readonly string[];
  packageTargetId?: string;
};

export default function ModularPricing({
  eyebrow = "Pricing",
  heading = "Transparent Pricing, Built Around You",
  description = "Explore modular solutions designed around your space, material preferences and requirements. Get a clearer understanding of your project before you begin.",
  eyebrowClassName,
  headingClassName,
  disclaimer,
  packageTargetId,
}: ModularPricingProps) {
  return (
    <section
      id="pricing"
      className="bg-[#f6f3ee] py-9 text-center md:py-[5.5vw]"
    >
      <div className="mx-auto w-[92%] md:w-[86%] xl:max-w-[88rem]">
        <Typography
          as="span"
          variant="label-12"
          className={cn(
            "mb-[1.2em] block text-[#595e49] uppercase",
            eyebrowClassName
          )}
        >
          {eyebrow}
        </Typography>
        <Typography
          as="h2"
          variant="heading-44"
          className={cn(
            "font-bold leading-[1.12] tracking-[-0.88px] text-inherit",
            headingClassName
          )}
        >
          {heading}
        </Typography>
        <Typography
          as="p"
          variant="body-16"
          className="mx-auto mt-4 mb-8 w-full max-w-2xl text-[#706f69] md:mt-[1.2em] md:mb-[4.4em]"
        >
          {description}
        </Typography>
        <div className="mx-auto grid w-full max-w-lg grid-cols-1 items-center gap-6 text-left lg:max-w-none lg:grid-cols-[1fr_1.44fr_1fr] lg:gap-5 xl:gap-[2vw]">
          {packages.map((plan) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              scrollTargetId={packageTargetId}
            />
          ))}
        </div>
        {disclaimer ? (
          <div className="mx-auto mt-10 max-w-2xl">
            <Typography
              as="p"
              variant="caption-12"
              className="text-[#706f69]"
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
