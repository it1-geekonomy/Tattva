import Image from "next/image";
import Link from "next/link";
import { fontMontblanc, fontMontserrat } from "@/lib/fonts";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

export default function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Tattva Lifespaces home"
      className="flex shrink-0 items-center gap-2 lg:justify-self-start"
    >
      <span
        className={cn(
          "flex h-12 w-9 shrink-0 items-center justify-center border",
          dark ? "border-[#7D7D80]" : "border-[#494949]",
        )}
      >
        <Image
          src="/Logo.svg"
          alt="Tattva Lifespaces logo"
          width={28}
          height={40}
          priority
          className={cn("h-10 w-7 object-contain", dark && "brightness-150")}
        />
      </span>
      <span className="flex flex-col items-start text-left">
        <Typography
          variant="h2"
          as="span"
          className={cn(
            fontMontblanc,
            "font-semibold leading-none text-[#910F33]"
          )}
        >
          Tattva
        </Typography>
        <Typography
          variant="h2"
          as="span"
          className={cn(
            fontMontserrat,
            "font-semibold leading-none",
            dark ? "text-white" : "text-[#494949]"
          )}
        >
          Lifespaces
        </Typography>
      </span>
    </Link>
  );
}
