export const CATEGORIES = ["Premium", "Modular"] as const;
export type Category = (typeof CATEGORIES)[number];

export const HOME_CATEGORY_COOKIE = "tattva-home";

export function parseHomeCategory(value: string | undefined): Category {
  return value === "Modular" ? "Modular" : "Premium";
}
