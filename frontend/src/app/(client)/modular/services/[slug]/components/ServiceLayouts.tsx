import { useId } from "react";
import Image from "next/image";
import Typography from "@/lib/Typography";

export interface ServiceLayoutsProps {
  eyebrow: string;
  heading: string;
  description: string;
  layouts: readonly {
    number: string;
    title: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
  }[];
}

export default function ServiceLayouts({
  eyebrow,
  heading,
  description,
  layouts,
}: ServiceLayoutsProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="bg-[#F5F2EF] px-3 py-6 sm:px-6 sm:py-12 lg:px-[6.25vw] lg:py-24"
    >
      <div className="grid gap-2 pb-5 text-center md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:items-end md:gap-10 md:pb-10 md:text-left lg:gap-16">
        <div className="min-w-0">
          <Typography
            as="p"
            variant="overline"
            className="pb-2 text-[#AC2A4E] md:pb-4"
          >
            {eyebrow}
          </Typography>
          <Typography
            id={headingId}
            as="h2"
            variant="heading-56"
            className="text-[#292725]"
          >
            {heading}
          </Typography>
        </div>
        <Typography as="p" variant="body-18" className="text-[#494949]">
          {description}
        </Typography>
      </div>
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
        {layouts.map((layout) => (
          <li key={layout.number} className="min-w-0 bg-white">
            <div className="relative aspect-[17/10] overflow-hidden">
              <Image
                src={layout.imageSrc}
                alt={layout.imageAlt}
                fill
                sizes="(min-width: 1024px) 28vw, (min-width: 768px) 31vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 lg:p-6">
              <Typography
                as="p"
                variant="overline"
                className="pb-2 text-[#AC2A4E]"
              >
                {layout.number}
              </Typography>
              <Typography
                as="h3"
                variant="title-28"
                className="pb-2 text-[#292725]"
              >
                {layout.title}
              </Typography>
              <Typography as="p" variant="body-16" className="text-[#494949]">
                {layout.description}
              </Typography>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
