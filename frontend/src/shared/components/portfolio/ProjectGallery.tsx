import Typography from "@/lib/Typography";
import ImageMosaic from "@/shared/components/ImageMosaic/ImageMosaic";

export interface ProjectGalleryImage {
  src: string;
  alt: string;
}

export interface ProjectGalleryProps {
  eyebrow: string;
  heading: string;
  caption: string;
  mainImage: ProjectGalleryImage;
  images: readonly ProjectGalleryImage[];
}

/** Gallery section pairing an eyebrow and heading with the 5-image ImageMosaic and caption. */
export default function ProjectGallery({
  eyebrow,
  heading,
  caption,
  mainImage,
  images,
}: ProjectGalleryProps) {
  return (
    <section
      aria-labelledby="project-gallery-heading"
      className="w-full bg-white px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-24"
    >
      <Typography
        as="p"
        variant="body-lg"
        className="pb-2 font-semibold leading-[1.333] tracking-[0.133em] text-[#AC2A4E] uppercase"
      >
        {eyebrow}
      </Typography>

      <Typography
        id="project-gallery-heading"
        as="h2"
        variant="display-2xl"
        className="pb-8 font-medium leading-[1.22] tracking-normal text-[#494949] lg:pb-10"
      >
        {heading}
      </Typography>

      <ImageMosaic main={mainImage} images={[...images]} />

      <Typography
        as="p"
        variant="h3"
        className="pt-6 font-normal leading-normal tracking-normal text-[#494949] lg:pt-8"
      >
        {caption}
      </Typography>
    </section>
  );
}
