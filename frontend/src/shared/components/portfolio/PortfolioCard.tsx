import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";

export interface PortfolioCardProps {
  title: string;
  location: string;
  scope: string;
  image: string;
  alt: string;
  href: string;
}

/** Portfolio project card with landscape photo, burgundy info bar, and corner arrow badge. */
export default function PortfolioCard({
  title,
  location,
  scope,
  image,
  alt,
  href,
}: PortfolioCardProps) {
  return (
    <article className="min-w-0">
      <Link
        href={href}
        className="group block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#721325]"
      >
        <div className="relative aspect-[542/244] w-full overflow-hidden bg-[#E8E2DA]">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(min-width: 1024px) 28vw, (min-width: 768px) 46vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex items-center justify-between gap-4 bg-[#721325] px-5 py-4 lg:px-6 lg:py-4.5">
          <div className="min-w-0">
            <Typography
              as="h3"
              variant="h3"
              className="truncate font-semibold text-[#F5F2EC]"
            >
              {title}
            </Typography>
            <Typography
              as="p"
              variant="body-16"
              className="truncate text-[#F5F2EC]"
            >
              {location} &nbsp;|&nbsp; {scope}
            </Typography>
          </div>

          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#F5F2EC] text-[#721325] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:size-11 lg:size-12 xl:size-14.5"
          >
            <ArrowUpRight className="size-4 xl:size-6" strokeWidth={1.75} />
          </span>
        </div>
      </Link>
    </article>
  );
}
