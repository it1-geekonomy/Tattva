import Image, { type ImageProps } from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

export interface BannerProps {
  title: string;
  eyebrow?: string;
  description?: string;
  imageSrc: ImageProps["src"];
  imageAlt: string;
  className?: string;
  imageClassName?: string;
}

/** Shared page hero. Pass each page's copy and image at the call site. */
export default function Banner({
  title,
  eyebrow,
  description,
  imageSrc,
  imageAlt,
  className,
  imageClassName,
}: BannerProps) {
  return (
    <section
      className={cn(
        "relative isolate flex min-h-[clamp(26rem,33.8542vw,40.625rem)] w-full items-end overflow-hidden bg-tattva-ink",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className={cn("object-cover object-center", imageClassName)}
      />
      <div className="relative z-10 w-full px-3 pt-28 pb-10 sm:px-6 lg:px-[6.25vw] lg:pb-[3.75vw]">
        {eyebrow && (
          <Typography
            as="p"
            variant="body-16"
            className="pb-1 sm:pb-4 font-semibold leading-none tracking-[0.1rem] text-white uppercase"
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          as="h1"
          variant="display-56"
          className="pb-2 sm:pb-5 text-white"
        >
          {title}
        </Typography>
        {description && (
          <Typography
            as="p"
            variant="h3"
            className="max-w-2xl font-normal leading-[1.6] text-white"
          >
            {description}
          </Typography>
        )}
      </div>
    </section>
  );
}
