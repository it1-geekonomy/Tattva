"use client";

import type { ReactNode } from "react";
import type { Category } from "@/shared/constants/category";
import { useCategoryTransition } from "./CategoryTransitionProvider";

export function CategorySwitchButton({
  category,
  className,
  children,
}: {
  category: Category;
  className?: string;
  children: ReactNode;
}) {
  const { switchCategory, isTransitioning } = useCategoryTransition();

  return (
    <button
      type="button"
      className={className}
      disabled={isTransitioning}
      onClick={() => switchCategory(category)}
    >
      {children}
    </button>
  );
}