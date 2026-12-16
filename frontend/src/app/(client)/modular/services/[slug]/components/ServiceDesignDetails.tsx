import { useId } from "react";
import Image from "next/image";
import Typography from "@/lib/Typography";

export interface ServiceDesignDetailsProps {
  eyebrow: string;
  heading: string;
  imageSrc: string;
  imageAlt: string;
  details: readonly { title: string; description: string }[];
}

export default function ServiceDesignDetails({
  eyebrow,
  heading,
  imageSrc,
  imageAlt,
  details,
}: ServiceDesignDetailsProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="bg-white px-3 pt-6 pb-4 sm:pb-0 sm:px-6 sm:pt-12 lg:px-[6.25vw] lg:pt-24"
    >
      <div className="grid items-center gap-5 sm:grid-cols-2 md:gap-10 lg:gap-24">
        <div className="relative aspect-[396/313] min-w-0 overflow-hidden">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 41vw, (min-width: 768px) 46vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 text-center sm:text-left">
          <Typography
            as="p"
            variant="overline"
            className="pb-3 text-[#AC2A4E] md:pb-6"
          >
            {eyebrow}
          </Typography>
          <Typography
            id={headingId}
            as="h2"
            variant="heading-56"
            className="pb-4 text-[#292725] md:pb-8"
          >
            {heading}
          </Typography>
          <ul>
            {details.map(({ title, description }) => (
              <li
                key={title}
                className="border-t border-[#DEDAD1] py-3 last:pb-0 md:py-4"
              >
                <Typography
                  as="h3"
                  variant="title-24"
                  className="pb-2 text-[#292725]"
                >
                  {title}
                </Typography>
                <Typography as="p" variant="body-16" className="text-[#494949]">
                  {description}
                </Typography>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
