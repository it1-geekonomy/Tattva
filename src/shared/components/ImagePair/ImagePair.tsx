import Image from "next/image";

interface ImagePairProps {
  images: { src: string; alt: string }[];
}

/** Two photos side by side from 640px, stacked on phones. */
export default function ImagePair({ images }: ImagePairProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
      {images.map((image) => (
        <div key={image.src} className="relative aspect-[825/481] w-full overflow-hidden rounded-xs">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
