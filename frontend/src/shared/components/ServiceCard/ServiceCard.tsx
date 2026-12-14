import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";

export interface ServiceCardData {
  id: number;
  title: string;
  description: string;
  href: string;
  image: { src: string; alt: string };
  icon: { src: string; alt: string };
}

interface ServiceCardProps {
  service: ServiceCardData;
  ctaLabel: string;
}

/**
 * Photo card with a frosted icon badge overlapping the photo, a title,
 * a short description and a full-width call-to-action pinned to the bottom.
 */
export default function ServiceCard({ service, ctaLabel }: ServiceCardProps) {
  return (
    <article className="flex h-full w-full flex-col rounded-xs border border-[#EAEAEA] bg-[#FAFAFA] px-6 pt-6 pb-10 shadow-[-2px_3px_59px_0px_rgba(0,0,0,0.08)]">
      <div className="relative aspect-[335/297] w-full overflow-hidden rounded-xs">
        <Image
          src={service.image.src}
          alt={service.image.alt}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover"
        />
      </div>

      {/* Frosted badge overlapping the bottom of the photo. */}
      <div className="relative z-10 -mt-12 ml-1.5 flex size-20 items-center justify-center rounded-xl border border-white/25 bg-gradient-to-b from-white/20 to-black/20 backdrop-blur-xl lg:-mt-13 lg:size-25">
        <div className="relative size-10 lg:size-14">
          <Image src={service.icon.src} alt={service.icon.alt} fill sizes="56px" className="object-contain" />
        </div>
      </div>

      <div className="mt-8 flex flex-1 flex-col justify-between gap-8">
        <div className="flex flex-col gap-5">
          <Typography
            variant="card"
            as="h3"
            className="text-left font-semibold text-[#AC2A4E]"
          >
            {service.title}
          </Typography>
          <Typography
            variant="body-xl"
            className="text-left font-medium text-[#505050]"
          >
            {service.description}
          </Typography>
        </div>

        <Link
          href={service.href}
          className="inline-flex h-10 w-full max-w-50 items-center justify-center gap-2.5 self-center bg-[#AC2A4E] px-5 py-2.5 transition-opacity hover:opacity-90 sm:max-w-none sm:self-auto lg:h-12"
        >
          <Typography variant="body-sm" as="span" className="text-center font-medium text-[#FFFFFF]">
            {ctaLabel}
          </Typography>
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-5 text-[#FFFFFF]" />
        </Link>
      </div>
    </article>
  );
}
