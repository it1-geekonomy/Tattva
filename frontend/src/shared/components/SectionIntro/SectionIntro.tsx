import Typography from "@/lib/Typography";

export interface SectionIntroProps {
  heading: string;
  /** Optional words shown after the heading in the accent colour. */
  highlight?: string;
  description?: string;
  /** Show a thin vertical line between heading and paragraph (desktop). */
  divider?: boolean;
  headingAs?: "h1" | "h2";
  /** Heading colour from Figma: "black" (#000000) or "ink" (#0B0B0B). */
  headingTone?: "black" | "ink";
  /** Centre the text on phones and tablets; left-aligned from lg. */
  centerOnMobile?: boolean;
  /** With centerOnMobile: keep the description left-aligned (heading stays centred). */
  descriptionLeft?: boolean;
}

const HEADING_TONE = {
  black: "text-[#000000]",
  ink: "text-[#0B0B0B]",
} as const;

/**
 * Large two-part heading on the left with a short paragraph on the right.
 * Stacks on smaller screens. Reusable on any page.
 */
export default function SectionIntro({
  heading,
  highlight,
  description,
  divider = false,
  headingAs = "h2",
  headingTone = "black",
  centerOnMobile = false,
  descriptionLeft = false,
}: SectionIntroProps) {
  const align = centerOnMobile ? "text-center lg:text-left" : "text-left";
  const descriptionAlign = descriptionLeft ? "text-left" : align;

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center lg:gap-x-8">
      <Typography
        variant="stat"
        as={headingAs}
        className={`${align} font-medium ${HEADING_TONE[headingTone]} ${divider ? "lg:col-span-6 xl:col-span-5" : "lg:col-span-6"}`}
      >
        {heading}
        {highlight && (
          <>
            {" "}
            <span className="text-[#AC2A4E]">{highlight}</span>
          </>
        )}
      </Typography>

      {description && (
        <Typography
          variant="h3"
          as="p"
          className={`${descriptionAlign} font-medium text-[#313131] ${
            divider
              ? "lg:col-span-6 lg:col-start-7 lg:border-l lg:border-[#AC2A4E] lg:pl-10"
              : "lg:col-span-5 lg:col-start-8"
          }`}
        >
          {description}
        </Typography>
      )}
    </div>
  );
}
