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
  | "caption-12"
  | "nav-link"
  | "brand-wordmark"
  | "eyebrow-13"
  | "display-70"
  | "subtitle-20"
  | "cta-15"
  | "cta-15-compact"
  | "eyebrow-11"
  | "title-24-semibold"
  | "body-15-responsive"
  | "cta-15-medium"
  | "title-24-regular"
  | "body-14-light"
  | "caption-13-relaxed"
  | "eyebrow-9"
  | "display-48-light"
  | "caption-12-relaxed"
  | "body-16-medium"
  | "micro-9"
  | "micro-7"
  | "label-12-responsive"
  | "heading-44-semibold"
  | "body-16-extralight"
  | "body-14-light-tight"
  | "overline-10"
  | "body-14-footer"
  | "heading-44-tight"
  | "body-18-semibold"
  | "body-18-bold"
  | "heading-44-bold"
  | "body-16-semibold"
  | "heading-56-tight"
  | "label-14-upper"
  | "caption-relaxed"
  | "stat-medium"
  | "body-lg-medium"
  | "body-lg-relaxed"
  | "caption-8";

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  variant?: TypographyVariant;
  as?: TypographyElement;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Responsive typography scale (320px -> 1920px fluid clamp).
 * Class order: family [style] weight size leading tracking transform.
 */
const variantStyles: Record<TypographyVariant, string> = {
  // 28px -> 112px
  "display-112":
    "font-sans font-normal text-[clamp(1.75rem,5.25vw+0.7rem,7rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 28px -> 112px
  "display-112-italic":
    "font-sans italic font-normal text-[clamp(1.75rem,5.25vw+0.7rem,7rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 26px -> 80px
  "display-80":
    "font-sans font-normal text-[clamp(1.625rem,3.375vw+0.95rem,5rem)] leading-[1.1] tracking-normal normal-case",

  // 24px -> 76px
  "display-76":
    "font-sans font-normal text-[clamp(1.5rem,3.25vw+0.85rem,4.75rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 24px -> 76px
  "display-76-italic":
    "font-sans italic font-normal text-[clamp(1.5rem,3.25vw+0.85rem,4.75rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 24px -> 72px
  hero: "font-sans font-bold text-[clamp(1.5rem,3vw+0.9rem,4.5rem)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 22px -> 64px
  "display-3xl":
    "font-sans font-semibold text-[clamp(1.375rem,2.625vw+0.85rem,4rem)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 22px -> 60px
  "heading-60":
    "font-sans font-normal text-[clamp(1.375rem,2.375vw+0.9rem,3.75rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 20px -> 56px
  "display-heading":
    "font-sans font-medium text-[clamp(1.25rem,2.25vw+0.8rem,3.5rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 20px -> 56px
  "display-56":
    "font-sans font-semibold text-[clamp(1.25rem,2.25vw+0.8rem,3.5rem)] leading-[1.1429] tracking-normal normal-case",

  // 20px -> 56px
  "heading-56":
    "font-sans font-medium text-[clamp(1.25rem,2.25vw+0.8rem,3.5rem)] leading-[1.1429] tracking-normal normal-case",

  // 20px -> 54px
  "heading-54":
    "font-sans font-normal text-[clamp(1.25rem,2.125vw+0.825rem,3.375rem)] leading-[1.1111] tracking-normal normal-case",

  // 20px -> 52px
  "heading-52":
    "font-sans font-normal text-[clamp(1.25rem,2vw+0.85rem,3.25rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 19px -> 51px
  stat: "font-sans font-normal text-[clamp(1.1875rem,2vw+0.7875rem,3.1875rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 18px -> 48px
  "display-2xl":
    "font-sans font-normal text-[clamp(1.125rem,1.875vw+0.75rem,3rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 18px -> 48px
  "display-48":
    "font-sans font-normal text-[clamp(1.125rem,1.875vw+0.75rem,3rem)] leading-[1.1667] tracking-normal normal-case",

  // 18px -> 48px
  "heading-48":
    "font-sans font-normal text-[clamp(1.125rem,1.875vw+0.75rem,3rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 18px -> 48px
  "heading-48-italic":
    "font-sans italic font-normal text-[clamp(1.125rem,1.875vw+0.75rem,3rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 18px -> 46px
  "heading-46":
    "font-sans font-normal text-[clamp(1.125rem,1.75vw+0.775rem,2.875rem)] leading-[1.1304] tracking-normal normal-case",

  // 18px -> 44px
  "display-mobile":
    "font-sans font-semibold text-[clamp(1.125rem,1.625vw+0.8rem,2.75rem)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 18px -> 44px
  "heading-44":
    "font-sans font-semibold text-[clamp(1.125rem,1.625vw+0.8rem,2.75rem)] leading-[1.1818] tracking-normal normal-case",

  // 17px -> 42px
  "heading-42":
    "font-sans font-normal text-[clamp(1.0625rem,1.5625vw+0.75rem,2.625rem)] leading-[1.1905] tracking-normal normal-case",

  // 17px -> 40px
  "heading-40":
    "font-sans font-normal text-[clamp(1.0625rem,1.4375vw+0.775rem,2.5rem)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 15px -> 39px
  section:
    "font-sans font-medium text-[clamp(0.9375rem,1.5vw+0.6375rem,2.4375rem)] leading-[1.5] tracking-[-0.02em] normal-case",

  // 13px -> 36px
  "display-xl":
    "font-sans font-medium text-[clamp(0.8125rem,1.4375vw+0.525rem,2.25rem)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 13px -> 36px
  "heading-36":
    "font-sans font-medium text-[clamp(0.8125rem,1.4375vw+0.525rem,2.25rem)] leading-[1.2222] tracking-normal normal-case",

  // 14px -> 34px
  project:
    "font-sans font-medium text-[clamp(0.875rem,1.25vw+0.625rem,2.125rem)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 13px -> 29px
  subtitle:
    "font-sans font-medium text-[clamp(0.8125rem,1vw+0.6125rem,1.8125rem)] leading-[1.5] tracking-normal normal-case",

  // 13px -> 28px
  h1: "font-sans font-medium text-[clamp(0.8125rem,0.9375vw+0.625rem,1.75rem)] leading-[1.29] tracking-[-0.01em] normal-case",

  // 13px -> 28px
  "title-28":
    "font-sans font-medium text-[clamp(0.8125rem,0.9375vw+0.625rem,1.75rem)] leading-[1.2857] tracking-normal normal-case",

  // 12px -> 26px
  card: "font-sans font-medium text-[clamp(0.75rem,0.875vw+0.575rem,1.625rem)] leading-[1.3] tracking-normal normal-case",

  // 12px -> 24px
  h2: "font-sans font-medium text-[clamp(0.75rem,0.75vw+0.6rem,1.5rem)] leading-[1.33] tracking-normal normal-case",

  // 12px -> 24px
  "title-24":
    "font-sans font-medium text-[clamp(0.75rem,0.75vw+0.6rem,1.5rem)] leading-[1.3333] tracking-normal normal-case",

  // 12px -> 20px
  h3: "font-sans font-medium text-[clamp(0.75rem,0.5vw+0.65rem,1.25rem)] leading-[1.4] tracking-normal normal-case",

  // 12px -> 18px
  "body-xl":
    "font-sans font-normal text-[clamp(0.75rem,0.375vw+0.675rem,1.125rem)] leading-[1.75] tracking-normal normal-case",

  // 12px -> 18px
  "body-18":
    "font-sans font-normal text-[clamp(0.75rem,0.375vw+0.675rem,1.125rem)] leading-[1.7778] tracking-normal normal-case",

  // 11px -> 16px
  "body-lg":
    "font-sans font-normal text-[clamp(0.6875rem,0.3125vw+0.625rem,1rem)] leading-[1.5] tracking-normal normal-case",

  // 11px -> 16px
  "body-16":
    "font-sans font-normal text-[clamp(0.6875rem,0.3125vw+0.625rem,1rem)] leading-[1.5] tracking-normal normal-case",

  // 11px -> 15px
  caption:
    "font-sans font-normal text-[clamp(0.6875rem,0.25vw+0.6375rem,0.9375rem)] leading-[1.5] tracking-normal normal-case",

  // 11px -> 15px
  "body-15":
    "font-sans font-normal text-[clamp(0.6875rem,0.25vw+0.6375rem,0.9375rem)] leading-[1.6] tracking-normal normal-case",

  // 10px -> 14px
  "body-sm":
    "font-sans font-semibold text-[clamp(0.625rem,0.25vw+0.575rem,0.875rem)] leading-[1.7] tracking-normal normal-case",

  // 10px -> 14px
  "label-14":
    "font-sans font-semibold text-[clamp(0.625rem,0.25vw+0.575rem,0.875rem)] leading-[1.7143] tracking-normal normal-case",

  // 10px -> 13px
  micro:
    "font-sans font-medium text-[clamp(0.625rem,0.1875vw+0.5875rem,0.8125rem)] leading-[1.6] tracking-normal uppercase",

  // 10px -> 13px
  "caption-13":
    "font-sans font-normal text-[clamp(0.625rem,0.1875vw+0.5875rem,0.8125rem)] leading-[1.5385] tracking-normal normal-case",

  // 9px -> 12px
  overline:
    "font-sans font-semibold text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.33] tracking-[0.1rem] uppercase",

  // 9px -> 12px
  "label-12":
    "font-sans font-semibold text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.3333] tracking-[0.1rem] normal-case",

  // 9px -> 12px
  "eyebrow-12":
    "font-sans font-semibold text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.3333] tracking-[0.15rem] normal-case",

  // 9px -> 12px
  "meta-12":
    "font-sans font-semibold text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.3333] tracking-[0.09rem] normal-case",

  // 9px -> 12px
  "tag-12":
    "font-sans font-semibold text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.3333] tracking-[0.1125rem] normal-case",

  // 9px -> 12px
  "caption-12":
    "font-sans font-normal text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)] leading-[1.6667] tracking-normal normal-case",

  "nav-link":
    "font-sans font-medium text-[clamp(0.875rem,0.22vw+0.8rem,1.125rem)] leading-none tracking-[0.03em] normal-case",

  "brand-wordmark":
    "font-sans font-semibold text-[clamp(1.125rem,0.2vw+1.05rem,1.25rem)] leading-[1.1] tracking-normal normal-case",

  "eyebrow-13":
    "font-sans font-normal text-[clamp(0.75rem,0.25vw+0.62rem,0.811875rem)] leading-[1.1085] tracking-[0.09rem] uppercase md:font-semibold",

  "display-70":
    "font-sans font-semibold text-[clamp(3rem,1.34vw+2.665rem,4.395rem)] leading-[1.3435] tracking-normal uppercase md:leading-[1.2841]",

  "subtitle-20":
    "font-sans font-light text-[clamp(0.875rem,0.3vw+0.81rem,1.2175rem)] leading-[1.55] tracking-normal normal-case md:font-medium md:leading-[1.6]",

  "cta-15":
    "font-sans font-normal text-[0.8125rem] leading-[1.2] tracking-normal normal-case md:font-medium md:text-[clamp(0.8125rem,0.13vw+0.78rem,0.9375rem)]",

  "cta-15-compact":
    "font-sans font-normal text-[0.75rem] leading-[1.2] tracking-normal normal-case md:font-medium md:text-[clamp(0.8125rem,0.13vw+0.78rem,0.9375rem)]",

  "eyebrow-11":
    "font-sans font-medium text-[0.6875rem] leading-[1.3333] tracking-[0.12rem] uppercase md:text-[clamp(0.5625rem,0.1875vw+0.525rem,0.75rem)]",

  "title-24-semibold":
    "font-sans font-semibold text-[clamp(1.25rem,0.3vw+1.15rem,1.5rem)] leading-[1.25] tracking-normal normal-case",

  "body-15-responsive":
    "font-sans font-light text-[clamp(0.875rem,0.1vw+0.84rem,0.9375rem)] leading-[1.55] tracking-normal normal-case md:font-normal",

  "cta-15-medium":
    "font-sans font-medium text-[0.875rem] leading-[1.2] tracking-normal normal-case md:text-[0.9375rem]",

  "title-24-regular":
    "font-sans font-normal text-[clamp(1rem,0.7518vw+0.8496rem,1.52625rem)] leading-[1.2854] tracking-normal normal-case",

  "body-14-light":
    "font-sans font-light text-[clamp(0.75rem,0.1741vw+0.7152rem,0.871875rem)] leading-[1.5] tracking-normal normal-case",

  "caption-13-relaxed":
    "font-sans font-normal text-[clamp(0.75rem,0.0625vw+0.73rem,0.8125rem)] leading-[1.6254] tracking-normal normal-case",

  "eyebrow-9":
    "font-sans font-semibold text-[0.5625rem] leading-[0.84375rem] tracking-normal uppercase",

  "display-48-light":
    "font-sans font-light text-[clamp(1.75rem,1.6071vw+1.4286rem,3rem)] leading-[1.2] tracking-normal normal-case",

  "caption-12-relaxed":
    "font-sans font-normal text-[0.75rem] leading-[1.9] tracking-normal normal-case",

  "body-16-medium":
    "font-sans font-medium text-[1rem] leading-[0.981875rem] tracking-normal normal-case",

  "micro-9":
    "font-sans font-normal text-[0.5625rem] leading-[1.8] tracking-normal normal-case",

  "micro-7":
    "font-sans font-normal text-[0.4375rem] leading-[0.65625rem] tracking-normal uppercase",

  "label-12-responsive":
    "font-sans font-semibold text-[clamp(0.6875rem,0.0893vw+0.6696rem,0.75rem)] leading-[1.3333] tracking-[0.1rem] uppercase",

  "heading-44-semibold":
    "font-sans font-semibold text-[clamp(1.75rem,1.4286vw+1.4643rem,2.75rem)] leading-[1.1818] tracking-normal normal-case",

  "body-16-extralight":
    "font-sans font-extralight text-[clamp(0.875rem,0.1786vw+0.8393rem,1rem)] leading-[1.5] tracking-normal normal-case",

  "body-14-light-tight":
    "font-sans font-light text-[clamp(0.75rem,0.1116vw+0.7277rem,0.875rem)] leading-[1.25rem] tracking-normal normal-case",

  "overline-10":
    "font-sans font-normal text-[0.625rem] leading-[1rem] tracking-[0.125rem] uppercase",

  "body-14-footer":
    "font-sans font-light text-[0.875rem] leading-[1.421875rem] tracking-normal normal-case",

  "heading-44-tight":
    "font-sans font-semibold text-[clamp(1.125rem,1.625vw+0.8rem,2.75rem)] leading-[1.12] tracking-[-0.055rem] normal-case",

  "body-18-semibold":
    "font-sans font-semibold text-[clamp(0.75rem,0.375vw+0.675rem,1.125rem)] leading-[1.375] tracking-[-0.0225rem] normal-case",

  "body-18-bold":
    "font-sans font-bold text-[clamp(0.75rem,0.375vw+0.675rem,1.125rem)] leading-[1.5556] tracking-[-0.02em] normal-case",

  "heading-44-bold":
    "font-sans font-bold text-[clamp(1.125rem,1.625vw+0.8rem,2.75rem)] leading-[1.12] tracking-[-0.055rem] normal-case",

  "body-16-semibold":
    "font-sans font-semibold text-[1em] leading-[1.5] tracking-normal normal-case",

  "heading-56-tight":
    "font-sans font-medium text-[clamp(1.25rem,2.25vw+0.8rem,3.5rem)] leading-[1.12] tracking-normal normal-case",

  "label-14-upper":
    "font-sans font-semibold text-[clamp(0.625rem,0.25vw+0.575rem,0.875rem)] leading-none tracking-normal uppercase",

  "caption-relaxed":
    "font-sans font-normal text-[clamp(0.6875rem,0.25vw+0.6375rem,0.9375rem)] leading-relaxed tracking-normal normal-case lg:text-lg lg:leading-relaxed",

  "stat-medium":
    "font-sans font-medium text-[clamp(1.1875rem,2vw+0.7875rem,3.1875rem)] leading-tight tracking-[-0.02em] normal-case sm:leading-relaxed",

  "body-lg-medium":
    "font-sans font-medium text-[clamp(0.6875rem,0.3125vw+0.625rem,1rem)] leading-snug tracking-normal normal-case sm:leading-relaxed",

  "body-lg-relaxed":
    "font-sans font-normal text-[clamp(0.6875rem,0.3125vw+0.625rem,1rem)] leading-relaxed tracking-normal normal-case",

  // 7px -> 8px
  "caption-8":
    "font-sans font-normal text-[clamp(0.4375rem,0.125vw+0.35rem,0.5rem)] leading-[1.5] tracking-normal normal-case",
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
