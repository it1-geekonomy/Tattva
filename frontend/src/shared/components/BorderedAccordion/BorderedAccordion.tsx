"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import Typography from "@/lib/Typography";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

interface BorderedAccordionProps {
  items: AccordionItem[];
  /** Item open on first render; leave out to start all closed. */
  defaultOpenId?: string;
  /**
   * Reserve room for the tallest answer so opening/closing never changes the
   * list height (content below the accordion stays still).
   */
  keepHeight?: boolean;
}

/** Boxed FAQ list: one item open at a time, smooth open/close, keyboard friendly. */
export default function BorderedAccordion({ items, defaultOpenId, keepHeight = false }: BorderedAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const [minHeight, setMinHeight] = useState<number>();
  const listRef = useRef<HTMLUListElement>(null);
  const baseId = useId();

  // Height = all questions closed + the tallest answer. It doesn't depend on
  // which item is open, so it is re-measured only when the width changes.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!keepHeight || !list) return;

    const measure = () => {
      const rows = Array.from(list.children) as HTMLElement[];
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      let closedHeight = gap * (rows.length - 1);
      let tallestAnswer = 0;
      for (const row of rows) {
        const question = row.querySelector("button");
        const answer = row.querySelector<HTMLElement>("[data-answer]");
        closedHeight += (question?.offsetHeight ?? 0) + (row.offsetHeight - row.clientHeight);
        tallestAnswer = Math.max(tallestAnswer, answer?.scrollHeight ?? 0);
      }
      setMinHeight(Math.ceil(closedHeight + tallestAnswer));
    };

    measure();
    let lastWidth = list.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (list.offsetWidth === lastWidth) return;
      lastWidth = list.offsetWidth;
      measure();
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [keepHeight, items]);

  return (
    <ul ref={listRef} className="flex w-full flex-col gap-2.5" style={keepHeight ? { minHeight } : undefined}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;

        return (
          <li key={item.id} className="w-full border border-[#DEDAD1] bg-[#FFFFFF]">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full cursor-pointer items-start justify-between gap-6 p-5 text-left lg:p-8"
            >
              <Typography variant="body-xl" as="span" className="flex-1 text-left font-semibold text-[#292B25]">
                {item.question}
              </Typography>
              {isOpen ? (
                <Minus aria-hidden="true" strokeWidth={1.5} className="mt-1 size-5 shrink-0 text-[#626B49]" />
              ) : (
                <Plus aria-hidden="true" strokeWidth={1.5} className="mt-1 size-5 shrink-0 text-[#626B49]" />
              )}
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div data-answer className="overflow-hidden">
                <Typography
                  variant="h3"
                  as="p"
                  className="px-5 pb-5 text-left font-normal text-[#77776F] lg:px-8 lg:pb-8"
                >
                  {item.answer}
                </Typography>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
