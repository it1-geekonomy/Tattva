import { useId } from "react";
import Image, { type StaticImageData } from "next/image";
import Typography from "@/lib/Typography";

export interface BannerProps {
  image: string | StaticImageData;
  content: string;
}

const Banner = ({ image, content }: BannerProps) => {
const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="relative w-full overflow-hidden h-[clamp(200px,15.408vw+142.22px,300px)]"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="object-cover object-bottom"
      />
      <div className="relative z-10 flex h-full w-full items-center justify-center px-4 sm:px-8 lg:px-16">
        <Typography
          variant="display-heading"
          as="h1"
          id={headingId}
          className="font-manrope max-w-full text-center uppercase font-light text-[#FFFFFF] tracking-[1.1]"
        >
          {content}
        </Typography>
      </div>
    </section>
  );
};

export default Banner;