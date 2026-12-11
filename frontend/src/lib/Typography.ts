import React from "react";
import { cn } from "@/lib/utils";

type TypographyElement = "h1" | "h2" | "h3" | "h4" | "p" | "span";

export type TypographyVariant =
  | "display-112"
  | "display-112-italic"
  | "display-80"
  | "display-76"
  | "display-76-italic"
  | "hero"
  | "display-3xl"
  | "heading-60"
  | "display-heading"
  | "display-56"
  | "heading-56"
  | "heading-54"
  | "heading-52"
  | "stat"
  | "display-2xl"
  | "display-48"
  | "heading-48"
  | "heading-48-italic"
  | "heading-46"
  | "display-mobile"
  | "heading-44"
  | "heading-42"
  | "heading-40"
  | "section"
  | "display-xl"
  | "heading-36"
  | "project"
  | "subtitle"
  | "h1"
  | "title-28"
  | "card"
  | "h2"
  | "title-24"
  | "h3"
  | "body-xl"
  | "body-18"
  | "body-lg"
  | "body-16"
  | "caption"
  | "body-15"
  | "body-sm"
  | "label-14"
  | "micro"
  | "caption-13"
  | "overline"
  | "label-12"
  | "eyebrow-12"
  | "meta-12"
  | "tag-12"
  | "caption-12";

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  variant?: TypographyVariant;
  as?: TypographyElement;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Responsive typography scale (360px -> 1920px fluid clamp).
 * Class order: family [style] weight size leading tracking transform.
 */
const variantStyles: Record<TypographyVariant, string> = {
  // 62px -> 112px
  "display-112":
    "font-sans font-normal text-[clamp(3.875rem,3.2051vw+3.1538rem,7rem)] leading-[1] tracking-[-0.14rem] normal-case",

  // 62px -> 112px
  "display-112-italic":
    "font-sans italic font-normal text-[clamp(3.875rem,3.2051vw+3.1538rem,7rem)] leading-[1] tracking-[-0.14rem] normal-case",

  // 44px -> 80px
  "display-80":
    "font-sans font-normal text-[clamp(2.75rem,2.3077vw+2.2308rem,5rem)] leading-[1.1] tracking-normal normal-case",

  // 42px -> 76px
  "display-76":
    "font-sans font-normal text-[clamp(2.625rem,2.1795vw+2.1346rem,4.75rem)] leading-[1] tracking-[-0.095rem] normal-case",

  // 42px -> 76px
  "display-76-italic":
    "font-sans italic font-normal text-[clamp(2.625rem,2.1795vw+2.1346rem,4.75rem)] leading-[1] tracking-[-0.095rem] normal-case",

  // 48px -> 72px
  hero: "font-sans font-bold text-[clamp(3rem,1.5385vw+2.6538rem,4.5rem)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 40px -> 64px
  "display-3xl":
    "font-sans font-semibold text-[clamp(2.5rem,1.5385vw+2.1538rem,4rem)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 39px -> 60px
  "heading-60":
    "font-sans font-normal text-[clamp(2.4375rem,1.3462vw+2.1346rem,3.75rem)] leading-[1] tracking-[-0.075rem] normal-case",

  // 36px -> 56px
  "display-heading":
    "font-sans font-medium text-[clamp(2.25rem,1.2821vw+1.9615rem,3.5rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 36px -> 56px
  "display-56":
    "font-sans font-semibold text-[clamp(2.25rem,1.2821vw+1.9615rem,3.5rem)] leading-[1.1429] tracking-normal normal-case",

  // 36px -> 56px
  "heading-56":
    "font-sans font-medium text-[clamp(2.25rem,1.2821vw+1.9615rem,3.5rem)] leading-[1.1429] tracking-normal normal-case",

  // 35px -> 54px
  "heading-54":
    "font-sans font-normal text-[clamp(2.1875rem,1.2179vw+1.9135rem,3.375rem)] leading-[1.1111] tracking-normal normal-case",

  // 34px -> 52px
  "heading-52":
    "font-sans font-normal text-[clamp(2.125rem,1.1538vw+1.8654rem,3.25rem)] leading-[1] tracking-[-0.065rem] normal-case",

  // 32px -> 51px
  stat: "font-sans font-normal text-[clamp(2rem,1.2179vw+1.726rem,3.1875rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 32px -> 48px
  "display-2xl":
    "font-sans font-normal text-[clamp(2rem,1.0256vw+1.7692rem,3rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 31px -> 48px
  "display-48":
    "font-sans font-normal text-[clamp(1.9375rem,1.0897vw+1.6923rem,3rem)] leading-[1.1667] tracking-normal normal-case",

  // 31px -> 48px
  "heading-48":
    "font-sans font-normal text-[clamp(1.9375rem,1.0897vw+1.6923rem,3rem)] leading-[1] tracking-[-0.06rem] normal-case",

  // 31px -> 48px
  "heading-48-italic":
    "font-sans italic font-normal text-[clamp(1.9375rem,1.0897vw+1.6923rem,3rem)] leading-[1] tracking-[-0.06rem] normal-case",

  // 30px -> 46px
  "heading-46":
    "font-sans font-normal text-[clamp(1.875rem,1.0256vw+1.6442rem,2.875rem)] leading-[1.1304] tracking-normal normal-case",

  // 28px -> 44px
  "display-mobile":
    "font-sans font-semibold text-[clamp(1.75rem,1.0256vw+1.5192rem,2.75rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 29px -> 44px
  "heading-44":
    "font-sans font-semibold text-[clamp(1.8125rem,0.9615vw+1.5962rem,2.75rem)] leading-[1.1818] tracking-normal normal-case",

  // 27px -> 42px
  "heading-42":
    "font-sans font-normal text-[clamp(1.6875rem,0.9615vw+1.4712rem,2.625rem)] leading-[1.1905] tracking-normal normal-case",

  // 26px -> 40px
  "heading-40":
    "font-sans font-normal text-[clamp(1.625rem,0.8974vw+1.4231rem,2.5rem)] leading-[1] tracking-[-0.05rem] normal-case",

  // 28px -> 39px
  section:
    "font-sans font-medium text-[clamp(1.75rem,0.7051vw+1.5913rem,2.4375rem)] leading-[1.5] tracking-[-0.02em] normal-case",

  // 26px -> 36px
  "display-xl":
    "font-sans font-medium text-[clamp(1.625rem,0.641vw+1.4808rem,2.25rem)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 23px -> 36px
  "heading-36":
    "font-sans font-medium text-[clamp(1.4375rem,0.8333vw+1.25rem,2.25rem)] leading-[1.2222] tracking-normal normal-case",

  // 24px -> 34px
  project:
    "font-sans font-medium text-[clamp(1.5rem,0.641vw+1.3558rem,2.125rem)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 22px -> 29px
  subtitle:
    "font-sans font-medium text-[clamp(1.375rem,0.4487vw+1.274rem,1.8125rem)] leading-[1.5] tracking-normal normal-case",

  // 22px -> 28px
  h1: "font-sans font-medium text-[clamp(1.375rem,0.3846vw+1.2885rem,1.75rem)] leading-[1.29] tracking-[-0.01em] normal-case",

  // 22px -> 28px
  "title-28":
    "font-sans font-medium text-[clamp(1.375rem,0.3846vw+1.2885rem,1.75rem)] leading-[1.2857] tracking-normal normal-case",

  // 20px -> 26px
  card: "font-sans font-medium text-[clamp(1.25rem,0.3846vw+1.1635rem,1.625rem)] leading-[1.3] tracking-normal normal-case",

  // 20px -> 24px
  h2: "font-sans font-medium text-[clamp(1.25rem,0.2564vw+1.1923rem,1.5rem)] leading-[1.33] tracking-normal normal-case",

  // 19px -> 24px
  "title-24":
    "font-sans font-medium text-[clamp(1.1875rem,0.3205vw+1.1154rem,1.5rem)] leading-[1.3333] tracking-normal normal-case",

  // 18px -> 20px
  h3: "font-sans font-medium text-[clamp(1.125rem,0.1282vw+1.0962rem,1.25rem)] leading-[1.4] tracking-normal normal-case",

  // 16px -> 18px
  "body-xl":
    "font-sans font-normal text-[clamp(1rem,0.1282vw+0.9712rem,1.125rem)] leading-[1.75] tracking-normal normal-case",

  // 16px -> 18px
  "body-18":
    "font-sans font-normal text-[clamp(1rem,0.1282vw+0.9712rem,1.125rem)] leading-[1.7778] tracking-normal normal-case",

  // 15px -> 16px
  "body-lg":
    "font-sans font-normal text-[clamp(0.9375rem,0.0641vw+0.9231rem,1rem)] leading-[1.5] tracking-normal normal-case",

  // 14px -> 16px
  "body-16":
    "font-sans font-normal text-[clamp(0.875rem,0.1282vw+0.8462rem,1rem)] leading-[1.5] tracking-normal normal-case",

  // 13px -> 15px
  caption:
    "font-sans font-normal text-[clamp(0.8125rem,0.1282vw+0.7837rem,0.9375rem)] leading-[1.5] tracking-normal normal-case",

  // 13px -> 15px
  "body-15":
    "font-sans font-normal text-[clamp(0.8125rem,0.1282vw+0.7837rem,0.9375rem)] leading-[1.6] tracking-normal normal-case",

  // 13px -> 14px
  "body-sm":
    "font-sans font-semibold text-[clamp(0.8125rem,0.0641vw+0.7981rem,0.875rem)] leading-[1.7] tracking-normal normal-case",

  // 13px -> 14px
  "label-14":
    "font-sans font-semibold text-[clamp(0.8125rem,0.0641vw+0.7981rem,0.875rem)] leading-[1.7143] tracking-normal normal-case",

  // 12px -> 13px
  micro:
    "font-sans font-medium text-[clamp(0.75rem,0.0641vw+0.7356rem,0.8125rem)] leading-[1.6] tracking-normal uppercase",

  // 12px -> 13px
  "caption-13":
    "font-sans font-normal text-[clamp(0.75rem,0.0641vw+0.7356rem,0.8125rem)] leading-[1.5385] tracking-normal normal-case",

  // 11px -> 12px
  overline:
    "font-sans font-semibold text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.33] tracking-[0.1rem] uppercase",

  // 11px -> 12px
  "label-12":
    "font-sans font-semibold text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.3333] tracking-[0.1rem] normal-case",

  // 11px -> 12px
  "eyebrow-12":
    "font-sans font-semibold text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.3333] tracking-[0.15rem] normal-case",

  // 11px -> 12px
  "meta-12":
    "font-sans font-semibold text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.3333] tracking-[0.09rem] normal-case",

  // 11px -> 12px
  "tag-12":
    "font-sans font-semibold text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.3333] tracking-[0.1125rem] normal-case",

  // 11px -> 12px
  "caption-12":
    "font-sans font-normal text-[clamp(0.6875rem,0.0641vw+0.6731rem,0.75rem)] leading-[1.6667] tracking-normal normal-case",
};

const Typography: React.FC<TypographyProps> = ({
  children,
  variant = "body-lg",
  as,
  className,
  style,
  ...props
}) => {
  const getTag = (): TypographyElement => {
    if (as) return as;
    if (variant === "h1" || variant === "h2" || variant === "h3") {
      return variant;
    }
    if (
      variant === "caption" ||
      variant === "micro" ||
      variant === "overline"
    ) {
      return "span";
    }
    return "p";
  };

  return React.createElement(
    getTag(),
    {
      ...props,
      className: cn("text-black", variantStyles[variant], className),
      style: {
        ...style,
        ...(className?.includes("normal-case")
          ? { textTransform: "none" as const }
          : null),
      },
    },
    children
  );
};

export default Typography;
