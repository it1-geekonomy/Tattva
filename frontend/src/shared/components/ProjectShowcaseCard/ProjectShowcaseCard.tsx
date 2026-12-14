import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";

export interface ProjectShowcaseData {
  title: string;
  location: string;
  image: { src: string; alt: string };
  /** When set, the whole card links here. */
  href?: string;
}

/** Locations longer than this use a smaller text size so they show in full. */
const LONG_LOCATION_LENGTH = 25;

/** Photo card with a frosted glass bar holding the title, location and an arrow. */
export default function ProjectShowcaseCard({ title, location, image, href }: ProjectShowcaseData) {
  const locationVariant = location.length > LONG_LOCATION_LENGTH ? "body-lg" : "h3";

  const content = (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-lg xl:gap-4 border-[1.5px] border-white/10 bg-white/2 px-3 py-3 backdrop-blur-[34px] xl:inset-x-5 xl:bottom-5 xl:px-8 xl:py-4 2xl:inset-x-7 2xl:bottom-6 2xl:px-12 2xl:py-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1 xl:gap-2">
          <Typography variant="subtitle" as="h3" className="text-left font-medium text-[#FFFFFF]">
            {title}
          </Typography>
          <div className="flex min-w-0 items-center gap-2 opacity-56">
            <Image src="/images/featured-projects/icons/location.png" alt="" aria-hidden="true" width={12} height={15} className="h-3.75 w-3 shrink-0" />
            <Typography variant={locationVariant} as="p" className="min-w-0 break-words text-left font-medium text-[#FFFFFF]">
              {location}
            </Typography>
          </div>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#FFFFFF] xl:size-14 2xl:size-20">
          <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-5 text-[#AC2A4E] xl:size-8 2xl:size-11" />
        </span>
      </div>
    </>
  );

  const className = "group relative block aspect-[829/515] w-full overflow-hidden rounded-md";

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
