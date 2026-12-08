import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Typography from "@/lib/Typography";

interface ArrowCtaButtonProps {
  label: string;
  href: string;
}

/** Outlined label button followed by a solid square with a diagonal arrow. */
export default function ArrowCtaButton({ label, href }: ArrowCtaButtonProps) {
  return (
    <Link href={href} className="group inline-flex w-full items-center gap-3 sm:w-auto">
      <span className="flex h-10 flex-1 items-center justify-center border border-[#AC2A4E] px-5 py-2.5 transition-colors group-hover:bg-[#AC2A4E] sm:flex-none lg:h-12">
        <Typography
          variant="body-sm"
          as="span"
          className="text-center font-medium text-[#AC2A4E] uppercase transition-colors group-hover:text-[#FFFFFF]"
        >
          {label}
        </Typography>
      </span>
      <span className="flex size-10 shrink-0 items-center justify-center bg-[#AC2A4E] lg:size-12">
        <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-6 text-[#FFFFFF]" />
      </span>
    </Link>
  );
}
