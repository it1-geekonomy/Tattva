"use client";

import { useEffect, useState } from "react";
import Typography from "@/lib/Typography";
import { CATEGORIES, type Category } from "@/shared/constants/category";
import { useCategoryTransition } from "@/shared/components/CategoryExperience";

export function CategoryToggle({
  category,
  className,
  menuOpen,
  variant = "light",
}: {
  category: Category;
  className: string;
  menuOpen?: boolean;
  variant?: "light" | "dark";
}) {
  const { switchCategory, isTransitioning } = useCategoryTransition();
  const [visualCategory, setVisualCategory] = useState(category);
  const isDark = variant === "dark";

  useEffect(() => {
    if (!isTransitioning) setVisualCategory(category);
  }, [category, isTransitioning]);

  return (
    <div
      className={`flex items-center border p-1 ${
        isDark ? "border-white/75" : "border-[#3A2E31]"
      } ${className} ${
        menuOpen === undefined
          ? ""
          : `transition-[translate,opacity] motion-reduce:transition-none ${
              menuOpen
                ? "translate-y-0 opacity-100 duration-[460ms,280ms] ease-[cubic-bezier(0.22,1,0.36,1),ease-out]"
                : "translate-y-[110%] opacity-0 duration-[200ms,160ms] ease-[cubic-bezier(0.4,0,1,1),ease-in]"
            }`
      }`}
    >
      <div className="relative grid h-full w-full grid-cols-2 items-center">
        <span
          aria-hidden="true"
          className={`category-toggle-pill absolute inset-y-0 left-0 w-1/2 ${
            isDark ? "bg-white" : "bg-[#3A2E31]"
          } ${visualCategory === "Modular" ? "translate-x-full" : ""}`}
        />
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === visualCategory}
            onClick={() => {
              if (item === visualCategory || isTransitioning) return;
              setVisualCategory(item);
              switchCategory(item);
            }}
            className="relative z-10 flex h-full cursor-pointer items-center justify-center whitespace-nowrap px-2 transition-colors duration-300"
          >
            <Typography
              variant="body-lg"
              as="span"
              className={`font-medium transition-colors duration-300 ${
                item === visualCategory
                  ? isDark
                    ? "text-[#1E1B18]"
                    : "text-white"
                  : isDark
                    ? "text-white"
                    : "text-[#323232]"
              }`}
            >
              {item}
            </Typography>
          </button>
        ))}
      </div>
    </div>
  );
}