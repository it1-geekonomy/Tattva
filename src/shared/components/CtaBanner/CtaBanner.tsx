import Link from "next/link";
import Typography from "@/lib/Typography";

export interface CtaBannerProps {
  heading: string;
  description: string;
  cta: { label: string; href: string };
}

/** Maroon gradient strip: heading | description | white button. Stacks on phones. */
export default function CtaBanner({ heading, description, cta }: CtaBannerProps) {
  return (
    <div className="flex w-full flex-col gap-6 bg-[linear-gradient(89deg,#79212F_0%,#D7929E_29%,#922D3F_76%,#6F1D2C_100%)] px-6 py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-16 lg:py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-20">
        <Typography variant="section" as="h2" className="shrink-0 text-left font-medium text-[#FFFFFF]">
          {heading}
        </Typography>
        <Typography
          variant="h3"
          as="p"
          className="text-left font-medium text-[#FFFFFF] lg:border-l lg:border-[#FFFFFF] lg:pl-20"
        >
          {description}
        </Typography>
      </div>
      <Link
        href={cta.href}
        className="inline-flex h-10 w-full shrink-0 items-center justify-center bg-[#FFFFFF] px-5 py-2.5 transition-opacity hover:opacity-90 sm:w-auto lg:h-12"
      >
        <Typography variant="body-sm" as="span" className="text-center font-bold text-[#782534] uppercase">
          {cta.label}
        </Typography>
      </Link>
    </div>
  );
}
