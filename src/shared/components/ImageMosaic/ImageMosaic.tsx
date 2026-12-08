import Image from "next/image";

interface MosaicImage {
  src: string;
  alt: string;
}

interface ImageMosaicProps {
  /** Large photo on the left. */
  main: MosaicImage;
  /** Up to four smaller photos in a 2×2 grid on the right. */
  images: MosaicImage[];
}

/** One large photo beside a 2×2 grid from 768px; stacked on phones. */
export default function ImageMosaic({ main, images }: ImageMosaicProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 lg:gap-6">
      <div className="relative col-span-2 aspect-[853/573] w-full overflow-hidden md:row-span-2 md:aspect-auto">
        <Image src={main.src} alt={main.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      {images.map((image) => (
        <div key={image.src} className="relative aspect-[398/270] w-full overflow-hidden">
          <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}
