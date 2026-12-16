"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import Typography from "@/lib/Typography";
import { BrandLogo } from "@/shared/components/Brand";
import { type Category } from "@/shared/constants/category";
import {
  MOBILE_LINK_DELAYS,
  MODULAR_NAV_LINKS,
  NAV_LINKS,
} from "@/shared/constants/navbar";
import { CategoryToggle } from "./categorytoggle";

// WHY: the invisible bold ::after copy reserves the bold width, so
// hovering/activating a link doesn't nudge its neighbours sideways.
const BOLD_ON_HOVER =
  "inline-grid hover:font-bold after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)]";

const NAVBAR_CONFIG = {
  Premium: {
    links: NAV_LINKS,
    mobileNavId: "mobile-navigation",
    brandDark: false,
    toggleVariant: "light" as const,
    headerClass: "sticky top-0 z-50 w-full bg-white",
    navBgClass: "bg-white",
    linkTextClass: `font-medium text-[#353535] ${BOLD_ON_HOVER}`,
    activeLinkClass: "font-bold",
    linkHoverClass: "transition-colors",
    barColorClass: "bg-[#3A2E31]",
    drawerBgClass: "bg-white",
    mobileLinkClass: "text-[#2B2224] active:bg-[#3A2E31]/5",
    mobileTextClass: "",
    dividerClass: "border-[#3A2E31]/10",
    mutedClass: "text-[#3A2E31]/40",
    accentClass: "text-[#8B1A3A]",
  },
  Modular: {
    links: MODULAR_NAV_LINKS,
    mobileNavId: "modular-mobile-navigation",
    brandDark: true,
    toggleVariant: "dark" as const,
    headerClass:
      "fixed inset-x-0 top-0 z-50 w-full border-b border-white/10 bg-black/20 backdrop-blur-[3.2869rem]",
    navBgClass: "",
    // Figma: Manrope 500 / 18px at the 1920 frame. Size scales 14px@1024 → 18px@1920.
    linkTextClass:
      `font-medium text-[clamp(0.875rem,0.4464vw+0.5893rem,1.125rem)] text-white ${BOLD_ON_HOVER}`,
    activeLinkClass: "font-bold",
    linkHoverClass: "",
    barColorClass: "bg-white",
    drawerBgClass: "bg-black",
    mobileLinkClass: "text-white active:bg-white/5",
    mobileTextClass: "text-white",
    dividerClass: "border-white/10",
    mutedClass: "text-white/40",
    accentClass: "text-[#E3C29B]",
  },
} as const;

export default function Navbar({
  category = "Premium",
}: {
  category?: Category;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const theme = NAVBAR_CONFIG[category];
  // pathname is the public URL (middleware rewrites /modular/* behind it),
  // so it compares directly with the nav hrefs. Detail pages count too.
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  // Safety net: always close the drawer when the route or hash changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const closeOnHashChange = () => setOpen(false);
    window.addEventListener("hashchange", closeOnHashChange);
    return () => window.removeEventListener("hashchange", closeOnHashChange);
  }, []);

  useEffect(() => {
    if (!open) return;

    // Lock the viewport so the sticky header keeps its scroll container.
    const root = document.documentElement;
    const wasScrollLocked = root.classList.contains("overflow-y-hidden");
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    root.classList.add("overflow-y-hidden");
    desktop.addEventListener("change", closeOnDesktop);

    return () => {
      if (!wasScrollLocked) root.classList.remove("overflow-y-hidden");
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return (
    <header className={theme.headerClass}>
      <nav
        className={`relative z-50 flex h-[3.875rem] w-full items-center justify-between gap-1 px-8 lg:grid lg:h-17 lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-4 xl:h-22 xl:px-[6.25vw] ${theme.navBgClass}`}
      >
        <BrandLogo dark={theme.brandDark} />

        <ul className="hidden items-center lg:flex lg:-translate-x-[1.5rem] lg:justify-self-center lg:gap-3 xl:gap-4 min-[85rem]:gap-5 2xl:gap-[2.33rem]">
          {theme.links.map(({ label, href }) => (
            <li key={label} className="whitespace-nowrap">
              {href ? (
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`whitespace-nowrap ${theme.linkHoverClass}`}
                >
                  <Typography
                    variant="nav-link"
                    as="span"
                    data-label={label}
                    className={`whitespace-nowrap ${theme.linkTextClass} ${isActive(href) ? theme.activeLinkClass : ""}`}
                  >
                    {label}
                  </Typography>
                </Link>
              ) : (
                <Typography
                  variant="nav-link"
                  as="span"
                  className={`whitespace-nowrap ${theme.linkTextClass}`}
                >
                  {label}
                </Typography>
              )}
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4 lg:justify-self-end">
          {/* Visible from 640px up, sits right before the hamburger */}
          <div className="hidden items-center sm:flex">
            <CategoryToggle
              category={category}
              variant={theme.toggleVariant}
              className="h-10 w-40 p-1 lg:h-12 lg:w-48 lg:p-1.5 xl:h-16 xl:w-60 2xl:h-18.5 2xl:w-[19.37rem]"
            />
          </div>

          {/* Three-line hamburger morphing into an X */}
          <button
            type="button"
            className="group relative size-9 shrink-0 cursor-pointer lg:hidden sm:size-11"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls={theme.mobileNavId}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="absolute left-1/2 top-1/2 block size-[1.375rem] -translate-x-1/2 -translate-y-1/2">
              <span
                className={`absolute left-0 top-1/2 h-[0.125rem] w-full rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none ${theme.barColorClass} ${
                  open ? "translate-y-0 rotate-45" : "-translate-y-[0.375rem]"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 h-[0.125rem] w-full rounded-full transition-opacity duration-200 motion-reduce:transition-none ${theme.barColorClass} ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 h-[0.125rem] w-full rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none ${theme.barColorClass} ${
                  open ? "translate-y-0 -rotate-45" : "translate-y-[0.375rem]"
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      <div
        id={theme.mobileNavId}
        data-open={open}
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-x-0 top-15 z-40 flex h-[calc(100dvh-3.75rem)] flex-col overflow-hidden transition-[clip-path] motion-reduce:transition-none lg:hidden ${theme.drawerBgClass} ${
          open
            ? "pointer-events-auto duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0)]"
            : "pointer-events-none duration-360 ease-[cubic-bezier(0.4,0,0.2,1)] [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-10"
        >
          <ul className="mx-auto flex w-full max-w-xl flex-col">
            {theme.links.map(({ label, href }, index) => (
              <li
                key={label}
                className={`overflow-hidden border-b ${theme.dividerClass}`}
              >
                <MobileNavItem
                  href={href}
                  onNavigate={() => setOpen(false)}
                  className={`block ${theme.mobileLinkClass}`}
                >
                  <span
                    className={`flex items-center gap-4 py-4 transition-[translate,opacity] motion-reduce:transition-none sm:py-5 ${
                      open
                        ? "translate-y-0 opacity-100 duration-[460ms,280ms] ease-[cubic-bezier(0.22,1,0.36,1),ease-out]"
                        : "translate-y-[110%] opacity-0 duration-[200ms,160ms] ease-[cubic-bezier(0.4,0,1,1),ease-in]"
                    } ${MOBILE_LINK_DELAYS[index]?.[open ? 0 : 1] ?? ""}`}
                  >
                    <span
                      className={`w-6 shrink-0 text-xs font-medium tabular-nums tracking-widest ${theme.mutedClass}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Typography
                      variant="h3"
                      as="span"
                      className={`flex-1 text-left ${theme.mobileTextClass}`}
                    >
                      {label}
                    </Typography>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className={`size-4 shrink-0 ${href ? theme.accentClass : theme.mutedClass}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </span>
                </MobileNavItem>
              </li>
            ))}
          </ul>

          {/* Only below 640px: sits right under the last link */}
          <div className="mx-auto mt-8 flex w-full max-w-xl justify-center sm:hidden">
            <CategoryToggle
              category={category}
              variant={theme.toggleVariant}
              className="h-10 w-44 p-1"
              menuOpen={open}
            />
          </div>
        </nav>
      </div>
    </header>
  );
}

// Renders a Link when href is set, otherwise plain text (page not built yet).
// The link navigates normally; the drawer closes on the same click.
function MobileNavItem({
  href,
  onNavigate,
  className,
  children,
}: {
  href: string | null;
  onNavigate: () => void;
  className: string;
  children: ReactNode;
}) {
  if (!href) {
    return <span className={`${className} cursor-default`}>{children}</span>;
  }

  return (
    <Link href={href} onClick={onNavigate} className={className}>
      {children}
    </Link>
  );
}