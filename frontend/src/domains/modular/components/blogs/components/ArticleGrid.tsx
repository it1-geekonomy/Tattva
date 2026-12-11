"use client";

import { useEffect, useRef } from "react";
import type { Article } from "@/domains/modular/components/blogs/conatsnts/articles";
import ArticleCard from "./articlecard";

export default function ArticleGrid({ articles }: { articles: readonly Article[] }) {
  const listRef = useRef<HTMLUListElement>(null);

  // Stacked mobile cards take the tallest card's height, so none peeks out from behind another
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const cards = Array.from(list.querySelectorAll("article"));
    const observer = new ResizeObserver(() => {
      const tallest = Math.max(...cards.map((card) => card.offsetHeight));
      list.style.setProperty("--card-height", `${tallest}px`);
    });
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [articles]);

  return (
    <ul ref={listRef} className="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-x-[clamp(16px,1.9vw,36px)] md:-mb-[clamp(40px,4.5vw,86px)] md:gap-y-[clamp(10px,1vw,18px)] lg:grid-cols-3">
      {articles.map((article) => (
        <li key={article.slug} className="bg-[#F5F2EF] max-md:sticky max-md:top-[min(var(--header-height,60px),calc(100svh_-_var(--card-height,0px)_-_24px))] max-md:min-h-[calc(var(--card-height,0px)_+_24px)] max-md:py-3 md:row-span-5 md:mb-[clamp(40px,4.5vw,86px)] md:grid md:grid-rows-subgrid">
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}