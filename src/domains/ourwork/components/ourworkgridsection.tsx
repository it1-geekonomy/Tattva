"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import {
  CATEGORIES,
  PROJECTS,
  PROJECTS_INTRO,
  type Category,
} from "../constants/projects";

// Pages are zero-based; "start-dots" and "end-dots" stand for hidden ranges
function getPageItems(current: number, total: number) {
  const pages = [...new Set([0, current - 1, current, current + 1, total - 1])]
    .filter((p) => p >= 0 && p < total)
    .sort((a, b) => a - b);

  const items: (number | "start-dots" | "end-dots")[] = [];

  pages.forEach((p, i) => {
    const gap = i > 0 ? p - pages[i - 1] : 1;
    // A single hidden page is shown as its number instead of dots
    if (gap === 2) items.push(p - 1);
    if (gap > 2) items.push(p <= current ? "start-dots" : "end-dots");
    items.push(p);
  });

  return items;
}

export default function ProjectsSection() {
  const [category, setCategory] = useState<Category>("Residential");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(9);
  const topRef = useRef<HTMLDivElement>(null);

  // 3 cards on mobile, 6 on md, 9 on lg
  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setPageSize(lg.matches ? 9 : md.matches ? 6 : 3);
      setPage(0);
    };
    update();
    md.addEventListener("change", update);
    lg.addEventListener("change", update);
    return () => {
      md.removeEventListener("change", update);
      lg.removeEventListener("change", update);
    };
  }, []);

  const filtered = PROJECTS.filter((p) => p.category === category);
  const totalPages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const goTo = (next: number) => {
    setPage(next);
    requestAnimationFrame(() =>
      topRef.current?.scrollIntoView({ behavior: "smooth" })
    );
  };

  return (
    <section
      aria-labelledby="projects-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,6vw,120px)]"
    >
      <div className="flex flex-col gap-[clamp(12px,2vw,32px)] md:flex-row md:items-center md:justify-between">
        <Typography
          variant="stat"
          as="h2"
          id="projects-heading"
          className="font-manrope font-medium text-[#000000]"
        >
          {PROJECTS_INTRO.heading}
        </Typography>
        <Typography
          variant="h3"
          as="p"
          className="font-manrope font-medium text-[#313131] md:max-w-[32ch]"
        >
          {PROJECTS_INTRO.description}
        </Typography>
      </div>

      <div className="mt-[clamp(24px,3vw,56px)] flex flex-wrap gap-[clamp(8px,1vw,20px)]">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => {
              setCategory(item);
              setPage(0);
            }}
            className={`rounded-[clamp(4px,0.4vw,8px)] border px-[clamp(10px,1vw,20px)] py-[clamp(6px,0.6vw,12px)] ${
              category === item
                ? "border-[#AC2A4E] bg-[#FFEEF3] text-[#AC2A4E]"
                : "border-[#000000] text-[#313131]"
            }`}
          >
            <Typography variant="h3" as="span" className="font-manrope font-medium">
              {item}
            </Typography>
          </button>
        ))}
      </div>

      <div
        ref={topRef}
        className="scroll-mt-[clamp(80px,10vw,140px)] pt-[clamp(24px,3vw,56px)]"
      >
        {/* Below md the cards are sticky, so each one slides over the previous */}
        <ul
          key={`${category}-${page}`}
          className="flex flex-col gap-[clamp(32px,12vw,80px)] md:grid md:grid-cols-2 md:gap-[clamp(16px,1.6vw,32px)] lg:grid-cols-3"
        >
          {visible.map((project, i) => (
            <li
              key={project.slug}
              className="sticky border border-[#D9D9D9] bg-white md:static"
              style={{ top: `calc(clamp(80px,22vw,100px) + ${i * 12}px)` }}
            >
              <Link
                href={`/our-work/${project.slug}`}
                className="flex h-full flex-col p-[clamp(16px,1.8vw,36px)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(min-width: 1024px) 28vw, (min-width: 768px) 44vw, 90vw"
                    className="object-cover"
                  />
                </div>
                <Typography
                  variant="h2"
                  as="h3"
                  className="mt-[clamp(12px,1.4vw,28px)] font-manrope font-medium text-[#000000]"
                >
                  {project.title}
                </Typography>
                <Typography
                  variant="caption"
                  as="p"
                  className="mt-[clamp(8px,0.8vw,16px)] font-manrope font-medium text-[#313131]/50"
                >
                  {project.description}
                </Typography>
                <div className="mt-auto flex flex-wrap gap-[clamp(6px,0.6vw,12px)] pt-[clamp(12px,1.2vw,24px)]">
                  {[project.area, project.year, project.location].map((tag) => (
                    <Typography
                      key={tag}
                      variant="body-sm"
                      as="span"
                      className="bg-[#F3F1EF] px-[clamp(8px,0.8vw,16px)] py-[clamp(4px,0.4vw,8px)] font-manrope font-medium text-[#717171]"
                    >
                      {tag}
                    </Typography>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Projects pagination"
          className="mt-[clamp(24px,3vw,48px)] flex flex-wrap justify-center gap-[clamp(4px,0.8vw,16px)]"
        >
          {getPageItems(page, totalPages).map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                aria-label={`Page ${item + 1}`}
                aria-current={page === item ? "page" : undefined}
                onClick={() => goTo(item)}
                className={`flex size-[clamp(34px,3vw,48px)] items-center justify-center rounded-[clamp(4px,0.4vw,8px)] border font-manrope font-medium ${
                  page === item
                    ? "border-[#AC2A4E] bg-[#FFEEF3] text-[#AC2A4E]"
                    : "border-[#D9D9D9] text-[#313131]"
                }`}
              >
                {item + 1}
              </button>
            ) : (
              <span
                key={item}
                className="flex h-[clamp(34px,3vw,48px)] w-[clamp(20px,2vw,32px)] items-center justify-center text-[#717171]"
              >
                …
              </span>
            )
          )}
        </nav>
      )}
    </section>
  );
}