import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { ABOUT_INTRO } from "@/domains/about/constants/about";

const { label, heading, vision, mission, images } = ABOUT_INTRO;

interface TextBlockProps {
  title: string;
  description: string;
  className?: string;
}

const TextBlock = ({ title, description, className }: TextBlockProps) => (
  <div
    className={cn(
      "col-span-2 mx-auto flex max-w-[440px] flex-col gap-3 text-center md:col-span-1 md:mx-0 md:text-left lg:gap-8",
      className,
    )}
  >
    <Typography variant="h1" as="h3" className="font-manrope font-medium text-[#000000]">
      {title}
    </Typography>
    <Typography variant="h3" as="p" className="font-manrope font-medium leading-[1.6] text-[#313131]">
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
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
    />
  </div>
);

export default function AboutIntro() {
  return (
    <section
      aria-labelledby="about-intro-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,5vw,96px)]"
    >
      <header className="mx-auto flex max-w-[960px] flex-col items-center gap-[clamp(16px,3vw,56px)] text-center">
        <Typography variant="body-lg" as="p" className="font-manrope font-medium uppercase text-[#AC2A4E]">
          {label}
        </Typography>
        <Typography
          variant="display-xl"
          as="h2"
          id="about-intro-heading"
          className="font-manrope text-balance font-medium leading-[1.35] text-[#000000] lg:leading-[1.5]"
        >
          {heading}
        </Typography>
      </header>

      {/* Below 1024px: kitchen, text, then an image pair. Desktop: Figma's three columns. */}
      <div className="mt-[clamp(32px,5vw,96px)] grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-10 lg:grid-cols-[500fr_556fr_500fr] lg:gap-x-[clamp(24px,2.92vw,56px)] lg:gap-y-8">
        <Frame
          {...images.middle}
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="col-span-2 aspect-[4/3] md:aspect-[16/9] lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-full"
        />
        <TextBlock {...vision} className="lg:col-start-1 lg:row-start-1" />
        <TextBlock {...mission} className="lg:col-start-3 lg:row-start-2 lg:self-end" />
        <Frame
          {...images.left}
          sizes="(min-width: 1024px) 30vw, 50vw"
          className="aspect-[4/5] md:aspect-[4/3] lg:col-start-1 lg:row-start-2 lg:aspect-[15/11] lg:self-end"
        />
        <Frame
          {...images.right}
          sizes="(min-width: 1024px) 30vw, 50vw"
          className="aspect-[4/5] md:aspect-[4/3] lg:col-start-3 lg:row-start-1 lg:aspect-[15/11] lg:self-start"
        />
      </div>
    </section>
  );
}