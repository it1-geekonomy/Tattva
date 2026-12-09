"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { updateHomeCategory } from "@/lib/home-category";
import type { Category } from "@/shared/constants/category";
import { resolvePathForCategory } from "@/shared/constants/client-routes";
import {
  CategoryTransitionOverlay,
  type WipePhase,
} from "./CategoryTransitionOverlay";

type CategoryTransitionContextValue = {
  switchCategory: (category: Category) => void;
  isTransitioning: boolean;
};

const CategoryTransitionContext =
  createContext<CategoryTransitionContextValue | null>(null);

const WIPE_MS = 460;
const WAIT_SAME_PATH_MS = 160;
const WAIT_PATH_CHANGE_MS = 3000;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function nextFrames(count: number) {
  return new Promise<void>((resolve) => {
    let left = count;
    const step = () => {
      left -= 1;
      if (left <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function waitMs(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

export function CategoryTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<WipePhase | null>(null);
  const [targetCategory, setTargetCategory] = useState<Category | null>(null);

  const busyRef = useRef(false);
  const pendingCategoryRef = useRef<Category>("Premium");
  const pendingPathRef = useRef("/");
  const legRef = useRef<"close" | "swap" | "open" | null>(null);
  const pathWaitRef = useRef<{
    expected: string;
    resolve: () => void;
  } | null>(null);
  const animFallbackRef = useRef<number | null>(null);

  const clearAnimFallback = useCallback(() => {
    if (animFallbackRef.current !== null) {
      window.clearTimeout(animFallbackRef.current);
      animFallbackRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    busyRef.current = false;
    legRef.current = null;
    clearAnimFallback();
    setPhase(null);
    setTargetCategory(null);
    pathWaitRef.current = null;
  }, [clearAnimFallback]);

  useEffect(() => {
    const waiter = pathWaitRef.current;
    if (!waiter) return;
    if (pathname === waiter.expected) {
      waiter.resolve();
      pathWaitRef.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    if (!phase) return;
    const timeout = window.setTimeout(() => reset(), 6000);
    return () => window.clearTimeout(timeout);
  }, [phase, reset]);

  const waitForRouteReady = useCallback(
    async (path: string) => {
      if (path !== pathname) {
        router.prefetch(path);
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(resolve, WAIT_PATH_CHANGE_MS);
          pathWaitRef.current = {
            expected: path,
            resolve: () => {
              window.clearTimeout(timeout);
              resolve();
            },
          };
          router.push(path);
        });
        await nextFrames(2);
        return;
      }

      router.refresh();
      await waitMs(WAIT_SAME_PATH_MS);
      await nextFrames(2);
    },
    [pathname, router]
  );

  const scheduleLegFallback = useCallback(
    (leg: "close" | "open", handler: () => void) => {
      clearAnimFallback();
      animFallbackRef.current = window.setTimeout(() => {
        if (legRef.current === leg) handler();
      }, WIPE_MS + 100);
    },
    [clearAnimFallback]
  );

  const runSwapWhileSealed = useCallback(async () => {
    await updateHomeCategory(pendingCategoryRef.current, pathname);
    await waitForRouteReady(pendingPathRef.current);
    await nextFrames(2);
    legRef.current = "open";
    setPhase("opening");
    scheduleLegFallback("open", () => {
      if (legRef.current === "open") reset();
    });
  }, [pathname, reset, scheduleLegFallback, waitForRouteReady]);

  const handleCloseEnd = useCallback(() => {
    if (legRef.current !== "close") return;
    clearAnimFallback();
    legRef.current = "swap";
    setPhase("sealed");
    void runSwapWhileSealed();
  }, [clearAnimFallback, runSwapWhileSealed]);

  const handleOpenEnd = useCallback(() => {
    if (legRef.current !== "open") return;
    reset();
  }, [reset]);

  const switchCategory = useCallback(
    (next: Category) => {
      if (busyRef.current) return;
      busyRef.current = true;

      pendingCategoryRef.current = next;
      pendingPathRef.current = resolvePathForCategory(pathname, next);

      if (prefersReducedMotion()) {
        void (async () => {
          await updateHomeCategory(next, pathname);
          await waitForRouteReady(pendingPathRef.current);
          reset();
        })();
        return;
      }

      legRef.current = "close";
      setTargetCategory(next);
      setPhase("closing");
      scheduleLegFallback("close", handleCloseEnd);
    },
    [handleCloseEnd, pathname, reset, scheduleLegFallback, waitForRouteReady]
  );

  const isTransitioning = phase !== null;

  const value = useMemo(
    () => ({
      switchCategory,
      isTransitioning,
    }),
    [isTransitioning, switchCategory]
  );

  return (
    <CategoryTransitionContext.Provider value={value}>
      <div
        className={phase === "sealed" ? "category-experience-chrome--masked" : undefined}
        aria-hidden={phase === "sealed"}
      >
        {children}
      </div>
      <CategoryTransitionOverlay
        phase={phase}
        targetCategory={targetCategory}
        onCloseEnd={handleCloseEnd}
        onOpenEnd={handleOpenEnd}
      />
    </CategoryTransitionContext.Provider>
  );
}

export function useCategoryTransition() {
  const ctx = useContext(CategoryTransitionContext);
  if (!ctx) {
    throw new Error(
      "useCategoryTransition must be used within CategoryTransitionProvider"
    );
  }
  return ctx;
}