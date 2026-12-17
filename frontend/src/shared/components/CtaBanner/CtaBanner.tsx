import Link from "next/link";
import Typography from "@/lib/Typography";

export interface CtaBannerProps {
  heading: string;
  description: string;
  /** Leave href out to render a plain button with no link. */
  cta: { label: string; href?: string };
}

/**
 * Maroon gradient strip. Phones/tablets: everything stacked. 1024–1279px:
 * heading above description, button on the right. From 1280px: heading |
 * description | button in one row, as in Figma.
 */
const CTA_BUTTON_CLASS =
  "inline-flex h-10 w-auto shrink-0 items-center justify-center self-center bg-[#FFFFFF] px-5 py-2.5 transition-opacity hover:opacity-90 lg:h-12 lg:self-auto 2xl:h-16 2xl:px-6";

export default function CtaBanner({ heading, description, cta }: CtaBannerProps) {
  const ctaLabel = (
    <Typography variant="h3" as="span" className="text-center font-bold text-[#782534] uppercase">
      {cta.label}
    </Typography>
  );

  return (
    <div className="flex w-full flex-col gap-4 bg-[linear-gradient(89deg,#79212F_0%,#D7929E_29%,#922D3F_76%,#6F1D2C_100%)] px-4 pt-4 pb-6 sm:px-6 sm:py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-16 lg:py-8 2xl:min-h-43">
      <div className="flex min-w-0 flex-col gap-2 sm:gap-4 lg:flex-1 xl:flex-row xl:items-center xl:gap-12 2xl:gap-20">
        <Typography variant="section" as="h2" className="text-center font-medium text-[#FFFFFF] lg:text-left xl:shrink-0">
          {heading}
        </Typography>
        <Typography
          variant="h3"
          as="p"
          className="text-center font-medium text-[#FFFFFF] lg:text-left xl:min-w-0 xl:flex-1 2xl:w-148 2xl:flex-none xl:border-l xl:border-[#FFFFFF] xl:pl-12 2xl:pl-20"
        >
          {description}
        </Typography>
      </div>
      {cta.href ? (
        <Link href={cta.href} className={CTA_BUTTON_CLASS}>
          {ctaLabel}
        </Link>
      ) : (
        <button type="button" className={`${CTA_BUTTON_CLASS} cursor-pointer`}>
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
