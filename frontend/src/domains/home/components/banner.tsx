"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import DiscoverCta from "@/domains/home/components/DiscoverCta";
import HeroPanelCard from "@/domains/home/components/HeroPanelCard";
import HeroWordmark from "@/domains/home/components/HeroWordmark";
import {
  CONTENT_HEIGHT,
  CONTENT_TOP,
  FLUID,
  GRID_LINE_CLASSES,
  HERO_CENTER,
  HERO_FRAME_CLASS,
  HERO_IMAGE_SIZES,
  HERO_PANELS,
  HERO_STAGE,
  HERO_STAGE_CLASS,
  MOBILE_WORDMARK_CLASS,
} from "@/domains/home/constants/hero";
import { fontMontblanc } from "@/lib/fonts";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

/*
 * data-grow="wait": panels are fully hidden.
 * data-grow="play": they grow upwards one after another.
 * data-grow="done": these classes switch off, so card hover effects work as before.
 */
const PANEL_GROW_CLASSES = [
  "[&_[data-hero-panel]]:bg-transparent [&_[data-hero-panel]]:bg-none",
  "motion-safe:[&[data-grow=wait]_[data-hero-panel]]:[clip-path:inset(100%_0_0_0)]",
  "[&[data-grow=play]_[data-hero-panel]]:[clip-path:inset(0_0_0_0)]",
  "motion-safe:[&[data-grow=play]_[data-hero-panel]]:[transition:clip-path_1000ms_cubic-bezier(0.22,1,0.36,1)_var(--grow-delay,0ms)]",
  "[&_[data-hero-panel='1']]:[--grow-delay:220ms]",
  "[&_[data-hero-panel='2']]:[--grow-delay:440ms]",
  "[&_[data-hero-panel='3']]:[--grow-delay:660ms]",
];

const GROW_TOTAL_MS = 1700; // last delay + duration

/*
 * Heading: heading-40 size, medium weight, line gap matching Figma.
 * leading-normal! (1.5) is important so it beats the line height in heading-40.
 */
const HEADING_CLASS = "font-medium leading-normal! text-tattva-headline";

/* Button: same size on every screen. Narrow, tall, width follows text. */
const CTA_CLASS = "h-14 w-auto min-w-0 px-6";

/* Mobile staggered offsets (% of column width): panel 2 highest, then 4, 1, 3 */
const MOBILE_PANEL_OFFSETS = ["mt-[52%]", "mt-0", "mt-[61%]", "mt-[27%]"];

/** Plays the panel growth once, when the section comes into view. */
function useGrowOnView(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        section.dataset.grow = "play";
        timer = window.setTimeout(() => {
          section.dataset.grow = "done";
        }, GROW_TOTAL_MS);
      },
      { threshold: 0.2 }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [sectionRef]);
}

/** Hit-test desktop panels — CSS :hover is unreliable under scaled transforms. */
function useDesktopPanelHover(frameRef: RefObject<HTMLDivElement | null>) {
  const [hoveredPanel, setHoveredPanel] = useState<number | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const onMove = (event: PointerEvent) => {
      let found: number | null = null;

      frame
        .querySelectorAll<HTMLElement>("[data-hero-panel]")
        .forEach((panel) => {
          const rect = panel.getBoundingClientRect();
          if (
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom
          ) {
            found = Number(panel.dataset.heroPanel);
          }
        });

      setHoveredPanel((prev) => (prev === found ? prev : found));
    };
    const onLeave = () => setHoveredPanel(null);

    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerleave", onLeave);
    return () => {
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerleave", onLeave);
    };
  }, [frameRef]);

  return [hoveredPanel, setHoveredPanel] as const;
}

/**
 * Small screens: tap an image to show its text, tap outside the grid to close.
 * Uses event delegation on the grid, so HeroPanelCard needs no changes.
 */
function useTapToReveal(
  gridRef: RefObject<HTMLDivElement | null>,
  setHoveredPanel: (value: number | null) => void
) {
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const onTap = (event: Event) => {
      const panel = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-hero-panel]"
      );
      if (panel) setHoveredPanel(Number(panel.dataset.heroPanel));
    };

    const onOutside = (event: PointerEvent) => {
      if (!grid.contains(event.target as Node)) setHoveredPanel(null);
    };

    grid.addEventListener("click", onTap);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      grid.removeEventListener("click", onTap);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [gridRef, setHoveredPanel]);
}

export default function HomeBanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mobileGridRef = useRef<HTMLDivElement>(null);
  const [hoveredPanel, setHoveredPanel] = useDesktopPanelHover(frameRef);
  useGrowOnView(sectionRef);
  useTapToReveal(mobileGridRef, setHoveredPanel);

  // Required: stage scale math reads these CSS variables
  const stageVars = {
    ["--hero-stage-w" as string]: `${HERO_STAGE.width / 16}rem`,
    ["--hero-stage-h" as string]: `${HERO_STAGE.height / 16}rem`,
    ["--hero-content-top" as string]: `${CONTENT_TOP / 16}rem`,
    ["--hero-content-h" as string]: `${CONTENT_HEIGHT}`,
    ["--hero-stage-w-num" as string]: `${HERO_STAGE.width}`,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      data-grow="wait"
      aria-labelledby="home-hero-heading"
      className={cn(
        "relative -mt-19 flex w-full flex-col overflow-x-clip bg-white md:-mt-24 md:overflow-hidden md:bg-tattva-hero-bg",
        FLUID.sectionPadTop,
        FLUID.sectionPadBottom,
        PANEL_GROW_CLASSES
      )}
      style={stageVars}
    >
      <Typography
        variant="h1"
        as="h1"
        id="home-hero-heading"
        className="sr-only"
      >
        Crafting Spaces. Defining Lifestyles.
      </Typography>

      {/* Column guides on the full section (md and up) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] hidden md:block"
      >
        {GRID_LINE_CLASSES.map((lineClass) => (
          <span key={lineClass} className={lineClass} />
        ))}
      </div>

      {/* md and up: width-scaled art only (no text inside the scaled stage) */}
      <div ref={frameRef} className={HERO_FRAME_CLASS}>
        <div className={HERO_STAGE_CLASS}>
          <HeroWordmark />

          {HERO_PANELS.map((panel, index) => (
            <HeroPanelCard
              key={panel.src}
              panel={panel}
              index={index}
              hovered={hoveredPanel === index}
              priority
              sizes={HERO_IMAGE_SIZES.desktop}
              className={panel.slotClass}
            />
          ))}
        </div>
      </div>

      {/*
        md and up: copy sits outside the scaled stage, so heading-40 renders
        at the same real size at every width.
        pointer-events-none: this block overlaps the images, so it must not
        catch the mouse. Only the button turns pointer events back on.
      */}
      <div
        className={cn(
          "pointer-events-none relative z-20 hidden w-full flex-col items-start gap-6 md:-mt-[12.5vw] md:flex",
          FLUID.mobilePadX,
          "lg:px-16 xl:px-28"
        )}
      >
        <Typography
          variant="heading-40"
          as="p"
          aria-hidden
          className={HEADING_CLASS}
        >
          Crafting Spaces.
          <br />
          Defining Lifestyles.
        </Typography>
        <div className="pointer-events-auto">
          <DiscoverCta className={CTA_CLASS} />
        </div>
      </div>

      {/* Below 768px: wordmark → headline → CTA → images */}
      <div
        className={cn(
          "flex w-full flex-col md:hidden",
          FLUID.mobilePadTop,
          FLUID.mobilePadBottom
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-xl flex-col items-center",
            HERO_CENTER.shell,
            FLUID.mobilePadX
          )}
        >
          {/* Solid "Tat" + outlined "tva" */}
          <p
            className={cn(
              MOBILE_WORDMARK_CLASS,
              HERO_CENTER.text,
              fontMontblanc,
              "w-full text-center"
            )}
            aria-hidden
          >
            <span className="text-black">Tat</span>
            <span className="relative inline-block [font-variant-ligatures:none]">
              <span className="text-black [-webkit-text-stroke:0.125rem_#000]">
                tva
              </span>
              <span className="absolute top-0 left-0 text-white [-webkit-text-stroke:0]">
                tva
              </span>
            </span>
          </p>

          <div
            className={cn(
              "flex w-full flex-col items-center gap-6 text-center",
              HERO_CENTER.row
            )}
          >
            <Typography
              variant="heading-40"
              as="p"
              aria-hidden
              className={cn(HEADING_CLASS, "w-full text-center")}
            >
              Crafting Spaces.
              <br />
              Defining Lifestyles.
            </Typography>

            <DiscoverCta className={cn(CTA_CLASS, "self-center")} />
          </div>
        </div>

        {/* 4 staggered columns. Tap an image to show its text. */}
        <div
          ref={mobileGridRef}
          className="mt-8 grid w-full grid-cols-4 items-start gap-1.5 px-3 sm:gap-2 sm:px-4"
        >
          {HERO_PANELS.map((panel, index) => (
            <HeroPanelCard
              key={panel.src}
              panel={panel}
              index={index}
              hovered={hoveredPanel === index}
              onHoverChange={setHoveredPanel}
              priority={index < 2}
              sizes={HERO_IMAGE_SIZES.masonry}
              className={cn(
                "relative w-full aspect-[2/5]",
                MOBILE_PANEL_OFFSETS[index]
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}