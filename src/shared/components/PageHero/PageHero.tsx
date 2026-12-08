import Image from "next/image";
import Typography from "@/lib/Typography";

export interface PageHeroProps {
  eyebrow: string;
  heading: string;
  description: string;
  image: { src: string; alt: string };
}

/**
 * Full-width photo hero with a dark bottom gradient and left-aligned text
 * at the bottom (eyebrow, page heading, short intro).
 */
export default function PageHero({ eyebrow, heading, description, image }: PageHeroProps) {
  return (
    <section className="relative flex h-[26rem] w-full items-end overflow-hidden sm:h-[32rem] lg:h-[40.625rem]">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/3 to-black/80" />

      <div className="relative z-10 grid w-full grid-cols-1 px-3 pb-10 lg:grid-cols-12 lg:px-[6.25vw] lg:pb-21">
        <div className="flex flex-col gap-4 lg:col-span-6 2xl:col-span-5">
          <Typography variant="body-lg" className="text-left font-semibold text-[#FFFFFF] uppercase">
            {eyebrow}
          </Typography>
          <Typography variant="display-heading" as="h1" className="text-left font-semibold text-[#FFFFFF]">
            {heading}
          </Typography>
          <Typography variant="h2" as="p" className="text-left font-normal text-[#FFFFFF]">
            {description}
          </Typography>
        </div>
      </div>
    </section>
  );
}
