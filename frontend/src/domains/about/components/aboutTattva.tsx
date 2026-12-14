import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { ABOUT_INTRO } from "@/domains/about/constants/about";

const { label, heading, vision, mission, images } = ABOUT_INTRO;

interface TextBlockProps {
  title: string;
  description: string;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

// Below md the wrapper is "contents", so title and description sit directly in the grid
const TextBlock = ({
  title,
  description,
  className,
  titleClassName,
  descriptionClassName,
}: TextBlockProps) => (
  <div
    className={cn(
      "flex max-w-[clamp(200px,30vw,440px)] flex-col gap-[clamp(8px,2vw,32px)] text-left max-md:contents",
      className,
    )}
  >
    <Typography
      variant="h1"
      as="h3"
      className={cn(
        "font-manrope font-medium text-[#000000] md:max-lg:!text-[clamp(18px,2.9vw,26px)]",
        titleClassName,
      )}
    >
      {title}
    </Typography>
    <Typography
      variant="h3"
      as="p"
      className={cn(
        "font-manrope font-medium leading-[1.6] text-[#313131] md:max-lg:!text-[clamp(14px,2vw,18px)]",
        descriptionClassName,
      )}
    >
      {description}
    </Typography>
  </div>
);

interface FrameProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}

const Frame = ({ src, alt, sizes, className }: FrameProps) => (
  <div className={cn("relative w-full overflow-hidden", className)}>
    <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
  </div>
);

export default function AboutIntro() {
  return (
    <section
      aria-labelledby="about-intro-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,5vw,96px)] max-sm:pt-5"
    >
      {/* Full width below 1280px, clamped max-width from xl up */}
      <header className="mx-auto flex w-full flex-col items-center gap-[clamp(12px,3vw,56px)] text-center xl:max-w-[clamp(320px,75vw,960px)]">
        <Typography variant="body-lg" as="p" className="font-manrope font-medium uppercase text-[#AC2A4E]">
          {label}
        </Typography>
        <Typography
          variant="display-xl"
          as="h2"
          id="about-intro-heading"
          className="w-full max-w-none font-manrope font-medium leading-[1.35] text-[#000000] max-md:!leading-[1.5] lg:leading-[1.5]"
        >
          {heading}
        </Typography>
      </header>

      {/* Below 768px: staggered two columns. From 768px: three columns. */}
      <div className="mt-[clamp(24px,5vw,96px)] grid grid-cols-[163fr_142fr] gap-x-[clamp(12px,4vw,40px)] md:grid-cols-[500fr_556fr_500fr] md:gap-x-[clamp(20px,2.92vw,56px)] md:gap-y-[clamp(20px,2vw,32px)]">
        <Frame
          {...images.middle}
          sizes="(min-width: 768px) 33vw, 45vw"
          className="col-start-2 row-span-2 row-start-1 aspect-[142/188] self-start md:aspect-auto md:h-full md:self-stretch"
        />
        <TextBlock
          {...vision}
          className="md:col-start-1 md:row-start-1"
          titleClassName="max-md:col-start-1 max-md:row-start-2 max-md:mb-[clamp(8px,3vw,24px)] max-md:self-end"
          descriptionClassName="max-md:col-span-2 max-md:row-start-3 max-md:mt-[clamp(12px,3vw,24px)]"
        />
        <TextBlock
          {...mission}
          className="md:col-start-3 md:row-start-2 md:self-end"
          titleClassName="max-md:col-span-2 max-md:row-start-5 max-md:mt-[clamp(18px,4.5vw,32px)]"
          descriptionClassName="max-md:col-span-2 max-md:row-start-6 max-md:mt-[clamp(12px,3vw,24px)]"
        />
        <Frame
          {...images.left}
          sizes="(min-width: 768px) 30vw, 50vw"
          className="col-start-1 row-start-1 aspect-[163/119] self-start md:row-start-2 md:aspect-[15/11] md:self-end"
        />
      <Frame
  {...images.right}
  sizes="(min-width: 768px) 30vw, 50vw"
  className="col-start-1 row-start-4 mt-[clamp(24px,6vw,40px)] aspect-[163/119] max-sm:col-span-2 max-sm:w-[calc((100%-clamp(12px,4vw,40px))*163/305)] max-sm:justify-self-center md:col-start-3 md:row-start-1 md:mt-0 md:aspect-[15/11] md:self-start"
/>
      </div>
    </section>
  );
}