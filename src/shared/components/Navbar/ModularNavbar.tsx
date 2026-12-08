"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/shared/components/Brand";
import Typography from "@/lib/Typography";
import {
  MOBILE_LINK_DELAYS,
  MODULAR_NAV_LINKS,
} from "@/shared/constants/navbar";
import { CategoryToggle } from "./categorytoggle";

export default function ModularNavbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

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
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-white/15 bg-[#1a1612]/55 backdrop-blur-md">
      <nav className="relative z-50 flex h-15 w-full items-center justify-between gap-1 px-3 lg:grid lg:h-17 lg:grid-cols-[minmax(0,1fr)_max-content_minmax(0,1fr)] lg:gap-2 lg:px-4 xl:h-22 xl:gap-4 xl:px-[6.25vw]">
        <BrandLogo dark />

        <ul className="hidden items-center lg:flex lg:justify-self-center lg:gap-4 lg:pr-15 min-[85rem]:gap-5 2xl:gap-10">
          {MODULAR_NAV_LINKS.map(({ label, href }) => (
            <li key={href} className="whitespace-nowrap">
              <Link
                href={href}
                className="whitespace-nowrap transition-opacity hover:opacity-80"
              >
                <Typography
                  variant="body-lg"
                  as="span"
                  className="whitespace-nowrap font-medium text-white transition-colors"
                >
                  {label}
                </Typography>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-3 pl-1 pr-2 sm:gap-5 lg:translate-x-3 lg:justify-self-end lg:pl-0">
          <div className="hidden items-center lg:flex">
            <CategoryToggle
              category="Modular"
              variant="dark"
              className="h-14 w-[clamp(7.5rem,20vw,20rem)] p-1.5 xl:h-18.5 xl:w-[19.37rem]"
            />
          </div>
          <button
            type="button"
            className="relative size-7 shrink-0 cursor-pointer lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="modular-mobile-navigation"
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded bg-white transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
                open ? "translate-y-0 rotate-45" : "-translate-y-1.5"
              }`}
            />
            <span
              className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded bg-white transition-opacity duration-200 ease-in-out motion-reduce:transition-none ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded bg-white transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
                open ? "translate-y-0 -rotate-45" : "translate-y-1.5"
              }`}
            />
          </button>
        </div>
      </nav>

      <div
        id="modular-mobile-navigation"
        data-open={open}
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-x-0 top-15 z-40 flex h-[calc(100dvh-3.75rem)] flex-col justify-start overflow-y-auto overscroll-contain bg-[#1a1612]/95 text-center backdrop-blur-md transition-[clip-path] motion-reduce:transition-none lg:hidden ${
          open
            ? "pointer-events-auto duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0)]"
            : "pointer-events-none duration-360 ease-[cubic-bezier(0.4,0,0.2,1)] [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="h-4/5 shrink-0 px-6 pt-4"
        >
          <ul className="flex h-full flex-col items-center justify-evenly">
            <li className="lg:hidden">
              <CategoryToggle
                category="Modular"
                variant="dark"
                className="h-14 w-55"
                menuOpen={open}
              />
            </li>
            {MODULAR_NAV_LINKS.map(({ label, href }, index) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block overflow-hidden text-white"
                >
                  <Typography
                    variant="h3"
                    as="span"
                    className={`block text-white transition-[translate,opacity] motion-reduce:transition-none ${
                      open
                        ? "translate-y-0 opacity-100 duration-[460ms,280ms] ease-[cubic-bezier(0.22,1,0.36,1),ease-out]"
                        : "translate-y-[110%] opacity-0 duration-[200ms,160ms] ease-[cubic-bezier(0.4,0,1,1),ease-in]"
                    } ${MOBILE_LINK_DELAYS[index]?.[open ? 0 : 1] ?? ""}`}
                  >
                    {label}
                  </Typography>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
