"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Typography from "@/lib/Typography";
import { ARTICLES, CATEGORIES, type Category } from "@/domains/modular/components/blogs/conatsnts/articles";
import ArticleGrid from "./ArticleGrid";

const PAGE_SIZE = 6;
const ALL = "All Articles";
const PAGE_BUTTON =
  "min-h-[44px] cursor-pointer border border-[#DEDAD1] px-4 text-[#494949] transition-colors hover:border-[#630A23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#630A23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#DEDAD1]";
const FILTERS = [ALL, ...CATEGORIES] as const;
type Filter = typeof ALL | Category;

export default function LatestArticles() {
  const [activeFilter, setActiveFilter] = useState<Filter>(ALL);

  const [page, setPage] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = activeFilter === ALL ? ARTICLES : ARTICLES.filter((a) => a.category === activeFilter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const startIndex = (page - 1) * PAGE_SIZE;
  const articles = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const selectFilter = (filter: Filter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  const goToPage = (nextPage: number) => {
    // Render the new cards first, then scroll to the top card
    flushSync(() => setPage(nextPage));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      aria-labelledby="latest-articles-heading"
      className="w-full bg-[#F5F2EF] px-[clamp(20px,6.04vw,116px)] py-[clamp(40px,5vw,96px)]"
    >
      <header className="flex flex-col gap-[clamp(8px,0.8vw,16px)]">
        <Typography variant="body-lg" as="p" className="font-manrope font-semibold uppercase tracking-[0.12em] text-[#AC2A4E]">
          The Journal
        </Typography>
        <Typography variant="display-2xl" as="h2" id="latest-articles-heading" className="font-manrope font-medium normal-case text-[#494949]">
          Latest articles
        </Typography>
      </header>

      <div
        role="group"
        aria-label="Filter articles by category"
        className="mt-[clamp(20px,2.5vw,48px)] flex flex-wrap gap-[clamp(8px,1vw,20px)] border-b border-[#DEDAD1] pb-[clamp(20px,2.3vw,44px)]"
      >
        {FILTERS.map((filter) => {
          const isActive = filter === activeFilter;

          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => selectFilter(filter)}
              className={`min-h-[clamp(40px,3.9vw,75px)] cursor-pointer border px-[clamp(14px,1.7vw,32px)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#630A23] ${
                isActive ? "border-[#630A23] bg-[#630A23] text-[#FFFFFF]" : "border-[#DEDAD1] text-[#494949] hover:border-[#630A23]"
              }`}
            >
              <Typography
                variant="body-xl"
                as="span"
                className={`font-manrope font-semibold normal-case ${isActive ? "text-[#FFFFFF]" : "text-[#494949]"}`}
              >
                {filter}
              </Typography>
            </button>
          );
        })}
      </div>

      <div ref={listRef} className="mt-[clamp(24px,2.3vw,44px)] scroll-mt-[var(--header-height,clamp(60px,6vw,100px))]">
        <ArticleGrid articles={articles} />
      </div>

      <footer className="mt-[clamp(32px,3.5vw,68px)] flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDAD1] pt-[clamp(20px,2.3vw,44px)]">
        <p aria-live="polite">
          <Typography variant="body-xl" as="span" className="font-manrope normal-case text-[#77776F]">
            Showing {startIndex + 1}–{startIndex + articles.length} of {filtered.length} articles
          </Typography>
        </p>

        <nav aria-label="Articles pagination" className="flex items-center gap-3">
          {totalPages > 1 && (
            <button type="button" className={PAGE_BUTTON} disabled={page === 1} onClick={() => goToPage(page - 1)}>
              Previous
            </button>
          )}
          <Typography variant="body-lg" as="p" className="font-manrope font-semibold normal-case text-[#494949]">
            Page {page} of {totalPages}
          </Typography>
          {totalPages > 1 && (
            <button type="button" className={PAGE_BUTTON} disabled={page === totalPages} onClick={() => goToPage(page + 1)}>
              Next
            </button>
          )}
        </nav>
      </footer>
    </section>
  );
}