"use client";

import { useId, useState } from "react";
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
}

/** Boxed FAQ list: one item open at a time, smooth open/close, keyboard friendly. */
export default function BorderedAccordion({ items, defaultOpenId }: BorderedAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const baseId = useId();

  return (
    <ul className="flex w-full flex-col gap-2.5">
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
              <div className="overflow-hidden">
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
