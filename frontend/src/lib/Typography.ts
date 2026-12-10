import React from "react";
import { cn } from "@/lib/utils";

type TypographyElement = "h1" | "h2" | "h3" | "h4" | "p" | "span";

export type TypographyVariant =
  | "tattva-editorial-transparent-pricing-headline-112"
  | "tattva-editorial-built-around-you-headline-112"
  | "tattva-editorial-package-title-80"
  | "tattva-editorial-transparent-pricing-headline-76"
  | "tattva-editorial-built-around-you-headline-76"
  | "hero"
  | "display-3xl"
  | "tattva-editorial-consultation-heading-60"
  | "display-heading"
  | "tattva-display-compact"
  | "tattva-heading"
  | "tattva-editorial-package-name-54"
  | "tattva-editorial-consultation-heading-52"
  | "stat"
  | "display-2xl"
  | "tattva-number"
  | "tattva-editorial-transparent-pricing-headline-48"
  | "tattva-editorial-built-around-you-headline-48"
  | "tattva-editorial-package-name-46"
  | "display-mobile"
  | "tattva-display-mobile"
  | "tattva-editorial-rupees-42"
  | "tattva-editorial-consultation-heading-40"
  | "section"
  | "display-xl"
  | "tattva-heading-compact"
  | "project"
  | "subtitle"
  | "h1"
  | "tattva-title"
  | "card"
  | "h2"
  | "tattva-title-compact"
  | "h3"
  | "body-xl"
  | "tattva-body"
  | "body-lg"
  | "tattva-body-small"
  | "caption"
  | "tattva-editorial-inclusion-15"
  | "body-sm"
  | "tattva-control"
  | "micro"
  | "tattva-editorial-draft-pricing-disclaimer-13"
  | "overline"
  | "tattva-label"
  | "tattva-editorial-section-eyebrow-12"
  | "tattva-editorial-editorial-folio-12"
  | "tattva-editorial-home-size-12"
  | "tattva-editorial-draft-pricing-disclaimer-12";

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
  // 112px — Tattva/Editorial/Transparent pricing headline 112
  "tattva-editorial-transparent-pricing-headline-112":
    "font-sans font-normal text-[clamp(62px,3.2051vw+50.4616px,112px)] leading-[1] tracking-[-2.24px] normal-case",

  // 112px — Tattva/Editorial/Built around you headline 112
  "tattva-editorial-built-around-you-headline-112":
    "font-sans italic font-normal text-[clamp(62px,3.2051vw+50.4616px,112px)] leading-[1] tracking-[-2.24px] normal-case",

  // 80px — Tattva/Editorial/Package title 80
  "tattva-editorial-package-title-80":
    "font-sans font-normal text-[clamp(44px,2.3077vw+35.6923px,80px)] leading-[1.1] tracking-normal normal-case",

  // 76px — Tattva/Editorial/Transparent pricing headline 76
  "tattva-editorial-transparent-pricing-headline-76":
    "font-sans font-normal text-[clamp(42px,2.1795vw+34.1538px,76px)] leading-[1] tracking-[-1.52px] normal-case",

  // 76px — Tattva/Editorial/Built around you headline 76
  "tattva-editorial-built-around-you-headline-76":
    "font-sans italic font-normal text-[clamp(42px,2.1795vw+34.1538px,76px)] leading-[1] tracking-[-1.52px] normal-case",

  // 72px — Hero
  hero: "font-sans font-bold text-[clamp(48px,1.5385vw+42.4615px,72px)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 64px — Display 3XL
  "display-3xl":
    "font-sans font-semibold text-[clamp(40px,1.5385vw+34.4615px,64px)] leading-[1.1] tracking-[-0.03em] normal-case",

  // 60px — Tattva/Editorial/Consultation heading 60
  "tattva-editorial-consultation-heading-60":
    "font-sans font-normal text-[clamp(39px,1.3462vw+34.1537px,60px)] leading-[1] tracking-[-1.2px] normal-case",

  // 56px — Display Heading
  "display-heading":
    "font-sans font-medium text-[clamp(36px,1.2821vw+31.3846px,56px)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 56px — Tattva/Display compact
  "tattva-display-compact":
    "font-sans font-semibold text-[clamp(36px,1.2821vw+31.3844px,56px)] leading-[1.1429] tracking-normal normal-case",

  // 56px — Tattva/Heading
  "tattva-heading":
    "font-sans font-medium text-[clamp(36px,1.2821vw+31.3844px,56px)] leading-[1.1429] tracking-normal normal-case",

  // 54px — Tattva/Editorial/Package name 54
  "tattva-editorial-package-name-54":
    "font-sans font-normal text-[clamp(35px,1.2179vw+30.6156px,54px)] leading-[1.1111] tracking-normal normal-case",

  // 52px — Tattva/Editorial/Consultation heading 52
  "tattva-editorial-consultation-heading-52":
    "font-sans font-normal text-[clamp(34px,1.1538vw+29.8463px,52px)] leading-[1] tracking-[-1.04px] normal-case",

  // 51px — Stat
  stat: "font-sans font-normal text-[clamp(32px,1.2179vw+27.6154px,51px)] leading-[1.1] tracking-[-0.02em] normal-case",

  // 48px — Display 2XL
  "display-2xl":
    "font-sans font-normal text-[clamp(32px,1.0256vw+28.3077px,48px)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 48px — Tattva/Number
  "tattva-number":
    "font-sans font-normal text-[clamp(31px,1.0897vw+27.0771px,48px)] leading-[1.1667] tracking-normal normal-case",

  // 48px — Tattva/Editorial/Transparent pricing headline 48
  "tattva-editorial-transparent-pricing-headline-48":
    "font-sans font-normal text-[clamp(31px,1.0897vw+27.0771px,48px)] leading-[1] tracking-[-0.96px] normal-case",

  // 48px — Tattva/Editorial/Built around you headline 48
  "tattva-editorial-built-around-you-headline-48":
    "font-sans italic font-normal text-[clamp(31px,1.0897vw+27.0771px,48px)] leading-[1] tracking-[-0.96px] normal-case",

  // 46px — Tattva/Editorial/Package name 46
  "tattva-editorial-package-name-46":
    "font-sans font-normal text-[clamp(30px,1.0256vw+26.3078px,46px)] leading-[1.1304] tracking-normal normal-case",

  // 44px — Display Mobile
  "display-mobile":
    "font-sans font-semibold text-[clamp(28px,1.0256vw+24.3077px,44px)] leading-[1.15] tracking-[-0.02em] normal-case",

  // 44px — Tattva/Display mobile
  "tattva-display-mobile":
    "font-sans font-semibold text-[clamp(29px,0.9615vw+25.5386px,44px)] leading-[1.1818] tracking-normal normal-case",

  // 42px — Tattva/Editorial/Rupees 42
  "tattva-editorial-rupees-42":
    "font-sans font-normal text-[clamp(27px,0.9615vw+23.5386px,42px)] leading-[1.1905] tracking-normal normal-case",

  // 40px — Tattva/Editorial/Consultation heading 40
  "tattva-editorial-consultation-heading-40":
    "font-sans font-normal text-[clamp(26px,0.8974vw+22.7694px,40px)] leading-[1] tracking-[-0.8px] normal-case",

  // 39px — Section
  section:
    "font-sans font-medium text-[clamp(28px,0.7051vw+25.4615px,39px)] leading-[1.5] tracking-[-0.02em] normal-case",

  // 36px — Display XL
  "display-xl":
    "font-sans font-medium text-[clamp(26px,0.641vw+23.6923px,36px)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 36px — Tattva/Heading compact
  "tattva-heading-compact":
    "font-sans font-medium text-[clamp(23px,0.8333vw+20.0001px,36px)] leading-[1.2222] tracking-normal normal-case",

  // 34px — Project
  project:
    "font-sans font-medium text-[clamp(24px,0.641vw+21.6923px,34px)] leading-[1.2] tracking-[-0.015em] normal-case",

  // 29px — Subtitle
  subtitle:
    "font-sans font-medium text-[clamp(22px,0.4487vw+20.3846px,29px)] leading-[1.5] tracking-normal normal-case",

  // 28px — H1
  h1: "font-sans font-medium text-[clamp(22px,0.3846vw+20.6154px,28px)] leading-[1.29] tracking-[-0.01em] normal-case",

  // 28px — Tattva/Title
  "tattva-title":
    "font-sans font-medium text-[clamp(22px,0.3846vw+20.6154px,28px)] leading-[1.2857] tracking-normal normal-case",

  // 26px — Card
  card: "font-sans font-medium text-[clamp(20px,0.3846vw+18.6154px,26px)] leading-[1.3] tracking-normal normal-case",

  // 24px — H2
  h2: "font-sans font-medium text-[clamp(20px,0.2564vw+19.0769px,24px)] leading-[1.33] tracking-normal normal-case",

  // 24px — Tattva/Title compact
  "tattva-title-compact":
    "font-sans font-medium text-[clamp(19px,0.3205vw+17.8462px,24px)] leading-[1.3333] tracking-normal normal-case",

  // 20px — H3
  h3: "font-sans font-medium text-[clamp(18px,0.1282vw+17.5385px,20px)] leading-[1.4] tracking-normal normal-case",

  // 18px — Body XL
  "body-xl":
    "font-sans font-normal text-[clamp(16px,0.1282vw+15.5385px,18px)] leading-[1.75] tracking-normal normal-case",

  // 18px — Tattva/Body
  "tattva-body":
    "font-sans font-normal text-[clamp(16px,0.1282vw+15.5385px,18px)] leading-[1.7778] tracking-normal normal-case",

  // 16px — Body LG
  "body-lg":
    "font-sans font-normal text-[clamp(15px,0.0641vw+14.7692px,16px)] leading-[1.5] tracking-normal normal-case",

  // 16px — Tattva/Body small
  "tattva-body-small":
    "font-sans font-normal text-[clamp(14px,0.1282vw+13.5385px,16px)] leading-[1.5] tracking-normal normal-case",

  // 15px — Caption
  caption:
    "font-sans font-normal text-[clamp(13px,0.1282vw+12.5385px,15px)] leading-[1.5] tracking-normal normal-case",

  // 15px — Tattva/Editorial/Inclusion 15
  "tattva-editorial-inclusion-15":
    "font-sans font-normal text-[clamp(13px,0.1282vw+12.5385px,15px)] leading-[1.6] tracking-normal normal-case",

  // 14px — Body SM
  "body-sm":
    "font-sans font-semibold text-[clamp(13px,0.0641vw+12.7692px,14px)] leading-[1.7] tracking-normal normal-case",

  // 14px — Tattva/Control
  "tattva-control":
    "font-sans font-semibold text-[clamp(13px,0.0641vw+12.7692px,14px)] leading-[1.7143] tracking-normal normal-case",

  // 13px — Micro
  micro:
    "font-sans font-medium text-[clamp(12px,0.0641vw+11.7692px,13px)] leading-[1.6] tracking-normal uppercase",

  // 13px — Tattva/Editorial/Draft pricing disclaimer 13
  "tattva-editorial-draft-pricing-disclaimer-13":
    "font-sans font-normal text-[clamp(12px,0.0641vw+11.7692px,13px)] leading-[1.5385] tracking-normal normal-case",

  // 12px — Overline
  overline:
    "font-sans font-semibold text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.33] tracking-[1.6px] uppercase",

  // 12px — Tattva/Label
  "tattva-label":
    "font-sans font-semibold text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.3333] tracking-[1.6px] normal-case",

  // 12px — Tattva/Editorial/Section eyebrow 12
  "tattva-editorial-section-eyebrow-12":
    "font-sans font-semibold text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.3333] tracking-[2.4px] normal-case",

  // 12px — Tattva/Editorial/Editorial folio 12
  "tattva-editorial-editorial-folio-12":
    "font-sans font-semibold text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.3333] tracking-[1.44px] normal-case",

  // 12px — Tattva/Editorial/Home size 12
  "tattva-editorial-home-size-12":
    "font-sans font-semibold text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.3333] tracking-[1.8px] normal-case",

  // 12px — Tattva/Editorial/Draft pricing disclaimer 12
  "tattva-editorial-draft-pricing-disclaimer-12":
    "font-sans font-normal text-[clamp(11px,0.0641vw+10.7692px,12px)] leading-[1.6667] tracking-normal normal-case",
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
