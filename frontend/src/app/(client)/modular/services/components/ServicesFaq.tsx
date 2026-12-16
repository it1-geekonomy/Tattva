"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Minus } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { servicesFaq } from "../const/servicesfaq";

export default function ServicesFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const content = contentRef.current;
    const section = content?.parentElement;
    if (!content || !section) return;
    const panels = Array.from(content.querySelectorAll('[role="region"]'));

    const sizePhoto = () => {
      // Size the photo from the collapsed layout, including during a panel transition.
      const answerHeight = panels.reduce(
        (height, panel) => height + panel.getBoundingClientRect().height,
        0,
      );
      const closedHeight = content.getBoundingClientRect().height - answerHeight;
      section.style.setProperty("--faq-closed-height", `${closedHeight}px`);
    };

    sizePhoto();
    const observer = new ResizeObserver(sizePhoto);
    observer.observe(content, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="grid bg-[#292B25] lg:grid-cols-[1.055fr_0.945fr]"
    >
      <div ref={contentRef} className="px-3 py-8 md:px-6 lg:self-start lg:px-[6.25vw] lg:pt-20 lg:pb-6">
        <Typography
          as="p"
          variant="overline"
          className="pb-3 text-center text-white lg:pb-8 md:text-left"
        >
          {servicesFaq.eyebrow}
        </Typography>
        <Typography
          id={`${id}-heading`}
          as="h2"
          variant="heading-36"
          className="pb-3 text-center text-white lg:pb-10 md:text-left"
        >
          {servicesFaq.heading.firstLine}
          <br />
          {servicesFaq.heading.secondLine}
        </Typography>
        <Typography
          as="p"
          variant="body-18"
          className="pb-4 text-center text-white md:text-left lg:pb-8 xl:pb-15"
        >
          {servicesFaq.description}
        </Typography>

        <div className="flex flex-col gap-3 lg:gap-5">
          {servicesFaq.questions.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            const buttonId = `${id}-question-${index}`;
            const panelId = `${id}-answer-${index}`;

            return (
              <div key={`${question}-${index}`} className="border border-white/25">
                <Typography as="h3" variant="body-lg">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenIndex((current) =>
                        current === index ? null : index,
                      )
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-6 px-4 py-3 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:px-6 lg:py-6 lg:focus-visible:-outline-offset-2"
                  >
                    <span>{question}</span>
                    <span aria-hidden="true" className="relative size-4 shrink-0">
                      <Minus className="size-full" strokeWidth={1} />
                      <Minus
                        className={cn(
                          "absolute inset-0 size-full transition-[rotate,opacity] duration-300 ease-in-out motion-reduce:transition-none",
                          isOpen ? "rotate-0 opacity-0" : "rotate-90 opacity-100",
                        )}
                        strokeWidth={1}
                      />
                    </span>
                  </button>
                </Typography>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <Typography
                      as="p"
                      variant="body-lg"
                      className="px-4 pb-3 text-white md:px-6 lg:pb-6"
                    >
                      {answer}
                    </Typography>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="relative min-h-96 w-full lg:sticky lg:top-0 lg:h-[calc(var(--faq-closed-height)+6.75rem)] lg:self-start">
        <Image
          src={servicesFaq.imageSrc}
          alt={servicesFaq.imageAlt}
          fill
          sizes="(min-width: 1024px) 47.25vw, 100vw"
          className="object-cover object-top"
        />
      </div>
    </section>
  );
}
