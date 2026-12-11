import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import { FEATURED_ARTICLE } from "@/domains/modular/components/blogs/conatsnts/featuredarticle";

export default function FeaturedArticle() {
  const { label, heading, description, category, date, cta, image } = FEATURED_ARTICLE;

  return (
    <section
      aria-labelledby="featured-article-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] py-[clamp(40px,5vw,96px)]"
    >
      {/* Below lg: centred, smaller image with text below. From lg: Figma two columns */}
      <div className="grid items-center gap-[clamp(24px,3vw,32px)] lg:grid-cols-[954fr_640fr] lg:gap-[clamp(40px,4.48vw,86px)]">
        <div className="relative mx-auto aspect-[954/560] w-[92%] max-w-[680px] overflow-hidden md:w-[80%] lg:w-full lg:max-w-none">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, (min-width: 768px) 680px, 92vw"
            className="object-cover"
          />
        </div>

        {/* Text uses the full width inside the section padding */}
        <div className="flex w-full flex-col items-start gap-[clamp(12px,1.25vw,24px)]">
          <Typography
            variant="body-lg"
            as="p"
            className="font-manrope font-semibold uppercase !tracking-[0.12em] text-[#AC2A4E]"
          >
            {label}
          </Typography>

          <Typography
            variant="display-48"
            as="h2"
            id="featured-article-heading"
            className="font-manrope font-medium normal-case !leading-[1.22] text-[#494949]"
          >
            {heading}
          </Typography>

          <Typography
            variant="h2"
            as="p"
            className="font-manrope font-normal normal-case !leading-[1.77] text-[#494949]"
          >
            {description}
          </Typography>

          <p className="flex flex-wrap items-center gap-x-[clamp(6px,0.5vw,10px)]">
            <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#494949]">
              {category}
            </Typography>
            <span aria-hidden="true" className="text-[#494949]">
              ·
            </span>
            <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#494949]">
              <time dateTime={date.iso}>{date.display}</time>
            </Typography>
          </p>

          <Link
            href={cta.href}
            className="inline-flex min-h-[clamp(48px,3.9vw,75px)] items-center gap-[clamp(14px,1.875vw,36px)] bg-[#292B25] px-[clamp(20px,1.67vw,32px)] text-[#FFFFFF] transition-colors hover:bg-[#3d4037] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#292B25]"
          >
            <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#FFFFFF]">
              {cta.label}
            </Typography>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}