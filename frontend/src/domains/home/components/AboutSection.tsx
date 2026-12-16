import AboutRevealParagraph from "@/domains/home/components/AboutRevealParagraph";
import AboutStatRow from "@/domains/home/components/AboutStatRow";
import KnowMoreCta from "@/domains/home/components/KnowMoreCta";
import {
  ABOUT_EYEBROW,
  ABOUT_FLUID,
  ABOUT_STATEMENT,
  ABOUT_STATS,
} from "@/domains/home/constants/about";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

/**
 * Home About Us block — composed of small parts.
 * Mobile spacing mirrors hero `FLUID`; desktop uses larger spacing scale.
 */
export default function AboutSection() {
  return (
    <section
      id="about-us"
      aria-labelledby="about-us-heading"
      className={cn(
        "relative w-full bg-white",
        ABOUT_FLUID.sectionPadX,
        ABOUT_FLUID.sectionPadY
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full flex-col",
          ABOUT_FLUID.sectionMaxW,
          ABOUT_FLUID.eyebrowGap
        )}
      >
        <Typography
          variant="body-lg"
          as="p"
          id="about-us-heading"
          className={ABOUT_FLUID.eyebrow}
        >
          {ABOUT_EYEBROW}
        </Typography>

        <div className={cn("flex flex-col", ABOUT_FLUID.blockGap)}>
          <AboutRevealParagraph text={ABOUT_STATEMENT} />

          <div className="flex flex-col gap-10 sm:gap-12 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-10 lg:gap-y-16 xl:gap-x-16 xl:gap-y-20">
            {ABOUT_STATS.map((stat, index) => (
              <AboutStatRow
                key={stat.label}
                stat={stat}
                className={
                  index === 0
                    ? "lg:col-start-1 lg:row-start-1"
                    : "lg:col-start-1 lg:row-start-2"
                }
              />
            ))}

            {/* Centered below stats on mobile/tablet; aligned with second stat row on lg+ */}
            <KnowMoreCta className="mx-auto h-12 w-full max-w-xs min-w-0 shrink-0 self-center sm:h-14 sm:w-auto sm:min-w-48 lg:col-start-2 lg:row-start-2 lg:mx-0 lg:self-center" />
          </div>
        </div>
      </div>
    </section>
  );
}
