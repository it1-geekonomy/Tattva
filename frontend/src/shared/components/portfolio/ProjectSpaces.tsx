import Image from "next/image";
import Typography from "@/lib/Typography";

export interface ProjectSpaceItem {
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface ProjectSpacesProps {
  eyebrow: string;
  heading: string;
  spaces: readonly ProjectSpaceItem[];
  footnote?: string;
}

/** Four-column room-by-room showcase with image, title, description, and optional footnote. */
export default function ProjectSpaces({
  eyebrow,
  heading,
  spaces,
  footnote,
}: ProjectSpacesProps) {
  return (
    <section
      aria-labelledby="project-spaces-heading"
      className="w-full bg-white px-3 py-6 text-center sm:px-6 sm:py-12 md:text-left lg:px-[6.25vw] lg:py-24"
    >
      <Typography
        as="p"
        variant="body-16"
        className="pb-2 font-semibold tracking-[0.13em] text-[#AC2A4E] uppercase"
      >
        {eyebrow}
      </Typography>

      <Typography
        id="project-spaces-heading"
        as="h2"
        variant="display-48"
        className="pb-4 sm:pb-8 font-medium text-[#494949] lg:pb-10"
      >
        {heading}
      </Typography>

      <div className="grid grid-cols-1 gap-5 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {spaces.map(({ title, description, image }) => (
          <article key={title} className="min-w-0">
            <div className="relative aspect-[398/270] w-full overflow-hidden bg-[#F5F2EC]">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                className="object-cover"
              />
            </div>

            <Typography
              as="h3"
              variant="project"
              className="pt-3 pb-1 sm:pt-5 sm:pb-2 text-[#494949]"
            >
              {title}
            </Typography>

            <Typography
              as="p"
              variant="h3"
              className="font-normal leading-normal tracking-normal text-[#494949]"
            >
              {description}
            </Typography>
          </article>
        ))}
      </div>

      {footnote && (
        <Typography
          as="p"
          variant="h3"
          className="pt-4 sm:pt-8 font-normal leading-normal tracking-normal text-[#494949] lg:pt-10"
        >
          {footnote}
        </Typography>
      )}
    </section>
  );
}
