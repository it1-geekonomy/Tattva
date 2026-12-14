"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Typography from "@/lib/Typography";
import { ABOUT_RESULTS } from "@/domains/about/constants/stats";
import CountUp from "./counteranimation";

const { heading, description, image, stats } = ABOUT_RESULTS;

export default function AboutResults() {
  const listRef = useRef<HTMLUListElement>(null);

  // If any stat title wraps, make the one-line titles wrap too
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const sync = () => {
      const boxes = Array.from(list.querySelectorAll<HTMLElement>("[data-title]"));

      // Reset, then measure the natural wrapping
      boxes.forEach((box) => (box.style.maxWidth = ""));
      const lines = boxes.map((box) => box.firstElementChild!.getClientRects().length);
      if (!lines.some((count) => count > 1)) return;

      // Make one-line titles 1px too narrow, so they wrap
      boxes.forEach((box, i) => {
        if (lines[i] === 1) box.style.maxWidth = `${box.getBoundingClientRect().width - 1}px`;
      });
    };

    // Runs once on observe, then on every size change
    const observer = new ResizeObserver(sync);
    observer.observe(list);
    document.fonts.ready.then(sync);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="about-results-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(32px,3.5vw,64px)] lg:pt-[clamp(64px,5vw,104px)]"
    >
      {/* Stacked: image, heading, description. Desktop: image left, text right. */}
      <div className="grid gap-y-[clamp(16px,2vw,32px)] lg:grid-cols-[950fr_630fr] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(32px,5.2vw,100px)]">
        <div className="relative h-[clamp(160px,40vw,320px)] w-full overflow-hidden lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-[clamp(240px,17vw,324px)]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>

        <Typography
          variant="display-xl"
          as="h2"
          id="about-results-heading"
          className="w-full font-manrope text-center font-medium text-[#000000] md:text-left lg:col-start-2 lg:row-start-1"
        >
          {heading}
        </Typography>

        <Typography
          variant="h3"
          as="p"
          className="w-full font-manrope text-center font-medium leading-[1.6] text-[#313131] md:text-left lg:col-start-2 lg:row-start-2 lg:self-end"
        >
          {description}
        </Typography>
      </div>

      {/* Subgrid keeps values, titles and descriptions aligned across each row */}
      <ul
        ref={listRef}
        className="mt-[clamp(40px,10vw,200px)] grid grid-cols-1 gap-x-[clamp(24px,5vw,96px)] gap-y-[clamp(32px,4vw,48px)] text-center sm:grid-cols-2 md:text-left md:max-lg:grid-cols-[repeat(2,auto)] md:max-lg:justify-between lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <li key={stat.title} className="row-span-3 grid grid-rows-subgrid gap-y-[clamp(8px,1vw,16px)]">
            <Typography variant="stat" className="font-manrope font-semibold text-[#000000]">
              <CountUp value={stat.value} suffix={stat.suffix} />
            </Typography>
            <Typography variant="h2" as="h3" className="font-manrope font-medium text-[#000000]">
              <span data-title className="inline-block text-balance">
                <span>{stat.title}</span>
              </span>
            </Typography>
            <Typography
              variant="body-lg"
              className="font-manrope font-medium text-[#313131] max-sm:mx-auto max-sm:max-w-[420px] max-sm:text-balance md:max-lg:max-w-[40ch] md:max-lg:text-balance"
            >
              {stat.description}
            </Typography>
          </li>
        ))}
      </ul>
    </section>
  );
}