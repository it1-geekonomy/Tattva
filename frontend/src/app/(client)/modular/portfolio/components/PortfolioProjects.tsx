"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import PortfolioCard from "@/shared/components/portfolio/PortfolioCard";
import { cn } from "@/lib/utils";
import {
  CARDS_PER_PAGE,
  PAGINATION_BUTTON_CLASS,
  PANEL_VARIANTS,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  TWO_COL_CARDS_PER_PAGE,
  type Direction,
  type PortfolioCategory,
} from "../const/portfolio";

const TWO_COL_MEDIA_QUERY = "(min-width: 768px) and (max-width: 1279.98px)";

function subscribeTwoCol(callback: () => void) {
  const media = window.matchMedia(TWO_COL_MEDIA_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getTwoColSnapshot() {
  return window.matchMedia(TWO_COL_MEDIA_QUERY).matches;
}

function getTwoColServerSnapshot() {
  return false;
}

export default function PortfolioProjects() {
  const [{ category: activeCategory, page: pageIndex, direction }, setView] =
    useState<{
      category: PortfolioCategory;
      page: number;
      direction: Direction;
    }>({
      category: "All Portfolio",
      page: 0,
      direction: 0,
    });
  const reduceMotion = useReducedMotion() ?? false;
  const isTwoCol = useSyncExternalStore(
    subscribeTwoCol,
    getTwoColSnapshot,
    getTwoColServerSnapshot,
  );
  const cardsPerPage = isTwoCol ? TWO_COL_CARDS_PER_PAGE : CARDS_PER_PAGE;
  const sectionRef = useRef<HTMLElement>(null);

  const filteredProjects =
    activeCategory === "All Portfolio"
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter(
          (project) => project.category === activeCategory,
        );

  const totalPages = Math.ceil(filteredProjects.length / cardsPerPage);
  const currentPage = Math.min(pageIndex, Math.max(0, totalPages - 1));
  const visibleProjects = filteredProjects.slice(
    currentPage * cardsPerPage,
    (currentPage + 1) * cardsPerPage,
  );
  const hasPagination = filteredProjects.length > cardsPerPage;

  function handlePageChange(nextPage: number, nextDirection: Direction) {
    setView((prev) => ({
      ...prev,
      page: nextPage,
      direction: nextDirection,
    }));
    sectionRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Modular portfolio projects"
      className="scroll-mt-15 bg-[#F5F2EC] px-3 py-6 sm:px-6 sm:py-12 lg:scroll-mt-17 lg:px-[6.25vw] lg:py-20 xl:scroll-mt-22"
    >
      <div
        role="tablist"
        aria-label="Filter projects by space"
        className="flex flex-wrap items-center justify-center gap-2 pb-5 sm:gap-3 sm:pb-10 lg:gap-6 lg:pb-16"
      >
        {PORTFOLIO_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setView({ category, page: 0, direction: 0 })}
              className={cn(
                "cursor-pointer rounded-sm border px-6 py-2.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#721325]",
                isActive
                  ? "border-[#721325] bg-[#721325] text-white"
                  : "border-[#CDCDCD] bg-transparent text-[#1C140E] hover:border-[#721325] hover:text-[#721325]",
              )}
            >
              <Typography
                as="span"
                variant="body-16"
                className={cn(
                  "block text-center font-medium ",
                  isActive ? "text-white" : "text-inherit",
                )}
              >
                {category}
              </Typography>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden">
        <AnimatePresence
          mode="wait"
          initial={false}
          custom={{ direction, reduceMotion }}
        >
          <motion.div
            key={`${activeCategory}-${currentPage}`}
            role="tabpanel"
            aria-label={activeCategory}
            custom={{ direction, reduceMotion }}
            variants={PANEL_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3 lg:gap-7"
          >
            {visibleProjects.map(
              ({ id, slug, title, location, scope, image, alt, href, detail }) => (
                <PortfolioCard
                  key={id}
                  title={title}
                  location={location}
                  scope={scope}
                  image={image}
                  alt={alt}
                  href={detail ? `/portfolio/${slug}` : href}
                />
              ),
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {hasPagination && (
        <nav
          aria-label="Portfolio pagination"
          className="mt-5 flex items-center justify-center gap-4 sm:mt-10 lg:mt-14"
        >
          <button
            type="button"
            aria-label="Previous projects"
            disabled={currentPage === 0}
            onClick={() =>
              handlePageChange(Math.max(0, currentPage - 1), -1)
            }
            className={PAGINATION_BUTTON_CLASS}
          >
            <ArrowLeft aria-hidden="true" className="size-4 sm:size-5" strokeWidth={1.75} />
          </button>

          <Typography
            as="span"
            variant="body-lg"
            className="min-w-12 text-center font-medium tracking-normal text-[#1C140E]"
          >
            {currentPage + 1} / {totalPages}
          </Typography>

          <button
            type="button"
            aria-label="Next projects"
            disabled={currentPage >= totalPages - 1}
            onClick={() =>
              handlePageChange(Math.min(totalPages - 1, currentPage + 1), 1)
            }
            className={PAGINATION_BUTTON_CLASS}
          >
            <ArrowRight
              aria-hidden="true"
              className="size-4 sm:size-5"
              strokeWidth={1.75}
            />
          </button>
        </nav>
      )}
    </section>
  );
}
