import type { Category } from "@/shared/constants/category";

/** Public URL segments owned by Premium (cookie: Premium). */
const PREMIUM_STATIC_PATHS = new Set([
  "/about",
  "/our-work",
  "/services",
  "/featured-projects",
  "/contact-us",
]);

/** Public URL segments owned by Modular (cookie: Modular). */
const MODULAR_STATIC_PATHS = new Set([
  "/services",
  "/contact-us",
  "/pricing",
  "/portfolio",
  "/get-free-estimate",
  "/blogs",
]);

const PREMIUM_DYNAMIC = [
  /^\/our-work\/[^/]+$/,
  /^\/services\/[^/]+$/,
  /^\/featured-projects\/[^/]+$/,
] as const;

const MODULAR_DYNAMIC = [
  /^\/portfolio\/[^/]+$/, 
  /^\/services\/[^/]+$/,
] as const;

export function isPremiumPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (PREMIUM_STATIC_PATHS.has(pathname)) return true;
  return PREMIUM_DYNAMIC.some((pattern) => pattern.test(pathname));
}

export function isModularPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (MODULAR_STATIC_PATHS.has(pathname)) return true;
  return MODULAR_DYNAMIC.some((pattern) => pattern.test(pathname));
}

/** After toggling Premium/Modular, land on the same public path when both support it. */
export function resolvePathForCategory(
  pathname: string,
  category: Category
): string {
  if (category === "Modular") {
    return isModularPath(pathname) ? pathname : "/";
  }
  return isPremiumPath(pathname) ? pathname : "/";
}

export function categorySegment(category: Category): "premium" | "modular" {
  return category === "Modular" ? "modular" : "premium";
}