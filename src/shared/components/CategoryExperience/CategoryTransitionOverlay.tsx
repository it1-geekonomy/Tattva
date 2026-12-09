"use client";

import type { CSSProperties } from "react";
import type { Category } from "@/shared/constants/category";

export type WipePhase = "closing" | "sealed" | "opening";

const SURFACE: Record<Category, string> = {
  Premium: "#ffffff",
  Modular: "#1a1612",
};

export function CategoryTransitionOverlay({
  phase,
  targetCategory,
  onCloseEnd,
  onOpenEnd,
}: {
  phase: WipePhase | null;
  targetCategory: Category | null;
  onCloseEnd: () => void;
  onOpenEnd: () => void;
}) {
  if (!phase || !targetCategory) return null;

  const surface = SURFACE[targetCategory];

  return (
    <div
      className="category-experience-wipe fixed inset-0 z-[300]"
      data-phase={phase}
      style={{ "--wipe-surface": surface } as CSSProperties}
      aria-hidden="true"
    >
      {phase === "sealed" ? (
        <div
          className="category-experience-wipe__seal"
          style={{ backgroundColor: surface }}
        />
      ) : null}

      <div
        className="category-experience-wipe__panel category-experience-wipe__panel--left"
        style={{ backgroundColor: surface }}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (!String(event.animationName).includes("category-wipe")) return;
          if (phase === "closing") onCloseEnd();
          if (phase === "opening") onOpenEnd();
        }}
      />
      <div
        className="category-experience-wipe__panel category-experience-wipe__panel--right"
        style={{ backgroundColor: surface }}
      />
    </div>
  );
}