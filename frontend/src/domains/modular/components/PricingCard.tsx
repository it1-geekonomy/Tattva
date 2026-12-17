"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import type { Package } from "../constants/home";
import { MODULAR_BUTTON } from "../constants/styles";

export default function PricingCard({
  plan,
  scrollTargetId,
}: {
  plan: Package;
  scrollTargetId?: string;
}) {
  const { name, bedrooms, price, heading, features, featured } = plan;

  return (
    <article
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[0.25rem]",
        featured
          ? "border-0 bg-[linear-gradient(138deg,#801235,#64172e_26%,#a4556e_58%,#560d24)] px-8 pt-36 pb-12 text-white lg:px-[2.5vw] lg:pt-32 lg:pb-14"
          : "border border-[#e4dddf] border-t-[0.3rem] border-t-[#960e36] bg-[#fbf5f6] px-8 py-8 text-[#302e2b] lg:px-[2vw] lg:py-10"
      )}
    >
      {featured && (
        <span className="pointer-events-none absolute top-8 -left-12 w-52 -rotate-45 bg-[linear-gradient(90deg,#FFFFFF_0%,#CACACA_50%,#FFFFFF_100%)] py-1.5 text-center whitespace-nowrap text-[#960e36]">
          <Typography
            as="span"
            variant="body-16"
            className="font-bold text-inherit"
          >
            ✦ Popular Choice
          </Typography>
        </span>
      )}

      <Typography
        as="h3"
        variant="title-24"
        className="font-semibold text-inherit max-md:text-2xl"
      >
        {name}
      </Typography>
      <Typography
        as="p"
        variant="body-15"
        className={cn(
          "my-[0.7em]",
          featured ? "text-[#f6e8ec]" : "text-[#706f69]"
        )}
      >
        Ideal for {bedrooms} BHK Homes
      </Typography>
      <Typography
        as="span"
        variant={featured ? "display-48" : "heading-42"}
        className="block font-semibold text-inherit"
      >
        {bedrooms}BHK
      </Typography>
      <Typography
        as="p"
        variant="body-15"
        className={cn(
          "my-[0.7em]",
          featured ? "text-[#f6e8ec]" : "text-[#706f69]"
        )}
      >
        Starting from
      </Typography>
      <Typography
        as="span"
        variant={featured ? "display-48" : "heading-42"}
        className="block font-semibold text-inherit"
      >
        ₹{price} Lakhs
      </Typography>

      <Typography
        as="h4"
        variant="label-14"
        className={cn(
          "mt-[2.2em] mb-[1.2em]",
          featured ? "text-[#f6e8ec]" : "text-[#62595b]"
        )}
      >
        {heading}
      </Typography>

      <ul
        className={cn(
          "mb-8 grid flex-1 grid-cols-1 gap-x-4 gap-y-[1.05em]",
          featured && "mb-10 gap-y-[1.15em] sm:grid-cols-2 sm:grid-flow-col sm:grid-rows-6"
        )}
      >
        {features.map((feature, index) => (
          <li
            key={`${feature}-${index}`}
            className={cn(
              "flex items-start gap-2.5",
              featured ? "text-[#f6e8ec]" : "text-[#66605e]"
            )}
          >
            <Check
              aria-hidden="true"
              className="mt-[0.25em] size-[0.95em] shrink-0"
              strokeWidth={2}
            />
            <Typography
              as="span"
              variant="caption-13"
              className="text-inherit"
            >
              {feature}
            </Typography>
          </li>
        ))}
      </ul>

      <Link
        href="/pricing"
        aria-label={`Explore ${name} package`}
        onClick={
          scrollTargetId
            ? (event) => {
                event.preventDefault();
                const reduceMotion = window.matchMedia(
                  "(prefers-reduced-motion: reduce)"
                ).matches;
                document.getElementById(scrollTargetId)?.scrollIntoView({
                  behavior: reduceMotion ? "auto" : "smooth",
                  block: "start",
                });
              }
            : undefined
        }
        className={cn(
          MODULAR_BUTTON,
          "mt-auto w-full font-medium",
          featured
            ? "bg-white p-[1.15em] text-[#242424]"
            : "bg-[#71233a]"
        )}
      >
        <Typography as="span" variant="h3" className="font-semibold text-inherit">
          Explore Package
        </Typography>
      </Link>
    </article>
  );
}
