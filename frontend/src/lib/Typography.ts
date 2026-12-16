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
