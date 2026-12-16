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
        id="project-gallery-heading"
        as="h2"
        variant="display-48"
        className="pb-4 sm:pb-8 font-medium text-[#494949] lg:pb-10"
      >
        {heading}
      </Typography>

      <ImageMosaic main={mainImage} images={[...images]} />

      <Typography
        as="p"
        variant="h3"
        className="pt-3 sm:pt-6 font-normal leading-normal tracking-normal text-[#494949] lg:pt-8"
      >
        {caption}
      </Typography>
    </section>
  );
}
