export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Work", href: "/our-work" },
  { label: "Services", href: "/services" },
  { label: "Featured Projects", href: "/featured-projects" },
  { label: "Contact Us", href: "/contact-us" },
] as const;

export const MODULAR_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Get free estimate", href: "/get-free-estimate" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contact-us" },
] as const;

export const CATEGORIES = ["Premium", "Modular"] as const;
export type Category = (typeof CATEGORIES)[number];

export const HOME_CATEGORY_COOKIE = "tattva-home";

export function parseHomeCategory(value: string | undefined): Category {
  return value === "Modular" ? "Modular" : "Premium";
}

export const MOBILE_LINK_DELAYS = [
  ["delay-80", "delay-120"],
  ["delay-125", "delay-100"],
  ["delay-170", "delay-80"],
  ["delay-215", "delay-60"],
  ["delay-260", "delay-40"],
  ["delay-305", "delay-20"],
  ["delay-350", "delay-0"],
] as const;
