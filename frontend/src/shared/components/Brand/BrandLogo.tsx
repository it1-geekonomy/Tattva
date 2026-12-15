import Image from "next/image";
import Link from "next/link";
import { fontMontblanc, fontMontserrat } from "@/lib/fonts";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

export default function BrandLogo({
  dark = false,
  bordered = true,
}: {
  dark?: boolean;
  bordered?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Tattva Lifespaces home"
      className="flex shrink-0 items-center gap-2 lg:justify-self-start"
    >
      <span
        className={cn(
          "flex h-[2.43rem] w-[1.79625rem] shrink-0 items-center justify-center",
          bordered &&
            (dark
              ? "border-[0.04rem] border-[#949494]"
              : "border border-[#494949]")
        )}
      >
        <Image
          src="/Logo.svg"
          alt="Tattva Lifespaces logo"
          width={28}
          height={40}
          priority
          className={cn("h-[2.125rem] w-[1.5rem] object-contain", dark && "brightness-150")}
        />
      </span>
      <span className="flex flex-col items-start text-left">
        <Typography
          variant="h2"
          as="span"
          className={cn(
            fontMontblanc,
            "font-semibold text-[clamp(1.125rem,0.2vw+1.05rem,1.25rem)] leading-[1.1] text-[#910F33]"
          )}
        >
          Tattva
        </Typography>
        <Typography
          variant="h2"
          as="span"
          className={cn(
            fontMontserrat,
            "font-semibold text-[clamp(1.125rem,0.2vw+1.05rem,1.25rem)] leading-[1.1]",
            dark ? "text-white" : "text-[#494949]"
          )}
        >
          Lifespaces
        </Typography>
      </span>
    </Link>
  );
}
