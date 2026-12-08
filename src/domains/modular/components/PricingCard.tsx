import Link from "next/link";
import Typography from "@/lib/Typography";
import type { Package } from "../constants/home";
import s from "../modular.module.css";

export default function PricingCard({ plan }: { plan: Package }) {
  const { name, bedrooms, price, heading, features, featured } = plan;
  return (
    <article className={`${s.card} ${featured ? s.featured : ""}`}>
      {featured && (
        <span className={s.ribbon}>
          <Typography as="span" variant="tattva-control" className="text-inherit">
            ✦ Popular Choice
          </Typography>
        </span>
      )}
      <Typography as="h3" variant="tattva-title-compact" className="text-inherit">
        {name}
      </Typography>
      <Typography
        as="p"
        variant="tattva-editorial-inclusion-15"
        className="text-inherit"
      >
        Ideal for {bedrooms} BHK Homes
      </Typography>
      <Typography
        as="span"
        variant={featured ? "tattva-number" : "tattva-editorial-rupees-42"}
        className="block font-semibold text-inherit"
      >
        {bedrooms}BHK
      </Typography>
      <Typography
        as="p"
        variant="tattva-editorial-inclusion-15"
        className="text-inherit"
      >
        Starting from
      </Typography>
      <Typography
        as="span"
        variant={featured ? "tattva-number" : "tattva-editorial-rupees-42"}
        className="block font-semibold text-inherit"
      >
        ₹{price} Lakhs
      </Typography>
      <Typography as="h4" variant="tattva-control" className="text-inherit">
        {heading}
      </Typography>
      <div className={s.featureLists}>
        <ul>
          {features.map((f) => (
            <li key={f}>
              <Typography
                as="span"
                variant="tattva-editorial-draft-pricing-disclaimer-13"
                className="text-inherit"
              >
                {f}
              </Typography>
            </li>
          ))}
        </ul>
        {featured && (
          <ul aria-hidden="true">
            {features.map((f) => (
              <li key={f}>
                <Typography
                  as="span"
                  variant="tattva-editorial-draft-pricing-disclaimer-13"
                  className="text-inherit"
                >
                  {f}
                </Typography>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link
        className={s.button}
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
