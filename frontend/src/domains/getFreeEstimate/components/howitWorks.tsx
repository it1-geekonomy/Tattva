"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Typography from "@/lib/Typography";
import { HOW_IT_WORKS } from "@/domains/getFreeEstimate/constants/howitwork";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function StepArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 12"
      fill="none"
      stroke="#67182E"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="absolute left-[calc(100%+var(--step-gap)/2)] top-1/2 hidden h-[clamp(8px,0.7vw,12px)] w-[clamp(16px,1.8vw,36px)] -translate-x-1/2 -translate-y-1/2 md:block"
    >
      <path d="M1 6h37M33 1l5 5-5 5" />
    </svg>
  );
}

function splitTitle(title: string): [string, string?] {
  const index = title.lastIndexOf(" ");
  return index === -1 ? [title] : [title.slice(0, index), title.slice(index + 1)];
}

export default function HowItWorks() {
  const { heading, description, steps } = HOW_IT_WORKS;

  const listRef = useRef<HTMLOListElement>(null);
  const [anyWrapped, setAnyWrapped] = useState(false);

  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;

    const measure = () => {
      let wraps = false;

      list.querySelectorAll<HTMLElement>("[data-title-cell]").forEach((cell) => {
        const heading = cell.querySelector("h3");
        if (!heading) return;

        /* Use the real rendered font so the width matches what the browser lays out */
        const style = getComputedStyle(heading);
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        if ("letterSpacing" in ctx) {
          ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
        }

        const textWidth = ctx.measureText(cell.dataset.title ?? "").width;
        if (textWidth > cell.clientWidth - 0.5) wraps = true;
      });

      setAnyWrapped(wraps);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    document.fonts?.addEventListener("loadingdone", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, []);

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="w-full bg-[#F6F3EE] px-[clamp(20px,6.04vw,116px)] py-[clamp(40px,5vw,96px)]"
    >
      <div className="flex flex-col gap-[clamp(28px,3.5vw,56px)] lg:flex-row lg:items-center lg:gap-[clamp(24px,3vw,56px)]">
        <div className="flex flex-col gap-[clamp(8px,0.9vw,16px)] text-center lg:w-[clamp(200px,20vw,380px)] lg:shrink-0 lg:text-left">
          <Typography
            variant="display-mobile"
            as="h2"
            id="how-it-works-heading"
            className="font-manrope font-medium text-[#111111]"
          >
            {heading}
          </Typography>
          <Typography
            variant="body-xl"
            as="p"
            className="mx-auto max-w-[24em] font-manrope font-normal text-[#706C6B] lg:mx-0"
          >
            {description}
          </Typography>
        </div>

        <ol
          ref={listRef}
          className="grid grid-cols-1 gap-x-[var(--step-gap)] gap-y-[clamp(28px,4vw,48px)] [--step-gap:clamp(16px,2vw,32px)] [--step-row-gap:clamp(10px,1vw,16px)] sm:grid-cols-2 md:grid-cols-4 md:[--step-gap:clamp(24px,3vw,40px)] lg:min-w-0 lg:flex-1 lg:[--step-gap:clamp(32px,3.2vw,64px)]"
        >
          {steps.map(({ title, description: stepDescription, icon }, index) => {
            const [first, second] = splitTitle(title);
            const split = anyWrapped && Boolean(second);

            return (
              <li
                key={title}
                className="row-span-3 grid grid-rows-subgrid justify-items-center gap-y-[var(--step-row-gap)] text-center"
              >
                <div className="flex size-[clamp(40px,3.4vw,56px)] items-center justify-center rounded-[clamp(6px,0.5vw,8px)] bg-[#EAE2D3]">
                  <Image
                    src={icon.src}
                    alt={icon.alt}
                    width={32}
                    height={32}
                    className="size-[55%] object-contain"
                  />
                </div>

                {/* Plain div carries the data used for measuring; the arrow centres on it */}
                <div
                  data-title-cell
                  data-title={title}
                  className="relative flex w-full items-start justify-center"
                >
                  <Typography
                    variant="h3"
                    as="h3"
                    className="w-full font-manrope font-medium text-[#191919]"
                  >
                    <span className={split ? "md:block" : undefined}>
                      {second ? `${first} ` : first}
                    </span>
                    {second && <span className={split ? "md:block" : undefined}>{second}</span>}
                  </Typography>
                  {index < steps.length - 1 && <StepArrow />}
                </div>

                <Typography
                  variant="body-lg"
                  as="p"
                  className="max-w-[16em] font-manrope font-normal text-[#706C6B]"
                >
                  {stepDescription}
                </Typography>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}