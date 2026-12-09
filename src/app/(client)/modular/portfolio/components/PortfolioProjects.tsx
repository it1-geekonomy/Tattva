"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import PortfolioCard from "@/shared/components/portfolio/PortfolioCard";
import { cn } from "@/lib/utils";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategory,
} from "../const/portfolio";

const CARDS_PER_PAGE = 9;

type Direction = -1 | 0 | 1;

const panelVariants = {
  enter: ({
    direction,
    reduceMotion,
  }: {
    direction: Direction;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    x: reduceMotion || direction === 0 ? 0 : direction * 36,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({
    direction,
    reduceMotion,
  }: {
    direction: Direction;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    x: reduceMotion || direction === 0 ? 0 : direction * -36,
  }),
};

export default function PortfolioProjects() {
  const [{ category: activeCategory, page: pageIndex, direction }, setView] =
    useState<{
      category: PortfolioCategory;
      page: number;
      direction: Direction;
    }>({
      category: "All Projects",
      page: 0,
      direction: 0,
    });
  const reduceMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  const filteredProjects =
    activeCategory === "All Projects"
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter(
          (project) => project.category === activeCategory,
        );

  const totalPages = Math.ceil(filteredProjects.length / CARDS_PER_PAGE);
  const currentPage = Math.min(pageIndex, Math.max(0, totalPages - 1));
  const visibleProjects = filteredProjects.slice(
    currentPage * CARDS_PER_PAGE,
    (currentPage + 1) * CARDS_PER_PAGE,
  );
  const hasPagination = filteredProjects.length > CARDS_PER_PAGE;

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
      className="scroll-mt-15 bg-[#FAF7F2] px-3 py-12 sm:px-6 lg:scroll-mt-17 lg:px-[6.25vw] lg:py-24 xl:scroll-mt-22"
    >
      <div
        role="tablist"
        aria-label="Filter projects by space"
        className="flex flex-wrap items-center justify-center gap-3 pb-10 lg:gap-4 lg:pb-16"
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
                "cursor-pointer border px-6 py-2.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#721325]",
                isActive
                  ? "border-[#721325] bg-[#721325] text-white"
                  : "border-[#CDCDCD] bg-transparent text-[#1C140E] hover:border-[#721325] hover:text-[#721325]",
              )}
            >
              <Typography
                as="span"
                variant="body-lg"
                className={cn(
                  "block text-center font-medium tracking-normal",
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
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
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
          className="mt-10 flex items-center justify-center gap-4 lg:mt-14"
        >
          <button
            type="button"
            aria-label="Previous projects"
            disabled={currentPage === 0}
            onClick={() =>
              handlePageChange(Math.max(0, currentPage - 1), -1)
            }
            className="flex size-11 cursor-pointer items-center justify-center border border-[#CDCDCD] bg-transparent text-[#1C140E] transition-colors duration-200 hover:border-[#721325] hover:bg-[#721325] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#721325] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#CDCDCD] disabled:hover:bg-transparent disabled:hover:text-[#1C140E]"
          >
            <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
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
            className="flex size-11 cursor-pointer items-center justify-center border border-[#CDCDCD] bg-transparent text-[#1C140E] transition-colors duration-200 hover:border-[#721325] hover:bg-[#721325] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#721325] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#CDCDCD] disabled:hover:bg-transparent disabled:hover:text-[#1C140E]"
          >
            <ArrowRight
              aria-hidden="true"
              className="size-5"
              strokeWidth={1.75}
            />
          </button>
        </nav>
      )}
    </section>
  );
}
