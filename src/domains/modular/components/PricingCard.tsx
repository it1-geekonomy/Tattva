import Link from "next/link";
import { Check } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import type { Package } from "../constants/home";
import { MODULAR_BUTTON } from "../constants/styles";

export default function PricingCard({ plan }: { plan: Package }) {
  const { name, bedrooms, price, heading, features, featured } = plan;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-[0.25rem]",
        featured
          ? "border-0 bg-[linear-gradient(138deg,#801235,#64172e_26%,#a4556e_58%,#560d24)] p-8 pt-[4.5rem] text-white min-[60rem]:px-[2.5vw] min-[60rem]:pt-[4.9vw] min-[60rem]:pb-[2.25vw]"
          : "border border-[#e4dddf] border-t-[0.3rem] border-t-[#960e36] bg-[#fbf5f6] p-8 text-[#302e2b] min-[60rem]:p-[2vw]"
      )}
    >
      {featured && (
        <span className="pointer-events-none absolute top-7 -left-11 w-44 -rotate-45 bg-[#fff5f6] py-0.5 text-center text-[#a8123f]">
          <Typography
            as="span"
            variant="label-14"
            className="font-semibold text-inherit"
          >
            ✦ Popular Choice
          </Typography>
        </span>
      )}

      <Typography as="h3" variant="title-24" className="text-inherit">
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
          "mb-6 grid flex-1 grid-cols-1 gap-x-4 gap-y-[0.9em]",
          featured && "min-[24rem]:grid-cols-2"
        )}
      >
        {features.map((feature) => (
          <li
            key={feature}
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
        className={cn(
          MODULAR_BUTTON,
          "mt-auto w-full font-medium",
          featured
            ? "bg-white p-[1.15em] text-[#242424]"
            : "bg-[#71233a]"
        )}
        aria-label={`Explore ${name} package`}
        href="/pricing"
      >
        <Typography as="span" variant="body-xl" className="text-inherit">
          Explore Package
        </Typography>
      </Link>
    </article>
  );
}
