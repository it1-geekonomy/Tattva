"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import Typography from "@/lib/Typography";
import { servicesFaq } from "../const/servicesfaq";

const FAQ_STATUS_CLASS = "text-center text-sm text-white/75 md:text-left";

export default function ServicesFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const id = useId();

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="grid bg-[#292B25] lg:min-h-[50rem] lg:grid-cols-[1.055fr_0.945fr]"
    >
      <div className="px-3 py-8 md:px-6 lg:px-[6.25vw] lg:py-20">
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
          className="pb-4 text-center text-white lg:pb-16 md:text-left"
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
                    className="flex w-full cursor-pointer items-center justify-between gap-6 px-4 py-3 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:px-6 lg:py-6"
                  >
                    <span>{question}</span>
                    {isOpen ? (
                      <Minus
                        aria-hidden="true"
                        className="size-4 shrink-0"
                        strokeWidth={1}
                      />
                    ) : (
                      <Plus
                        aria-hidden="true"
                        className="size-4 shrink-0"
                        strokeWidth={1}
                      />
                    )}
                  </button>
                </Typography>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                >
                  <Typography
                    as="p"
                    variant="body-lg"
                    className="px-4 pb-3 text-white md:px-6 lg:pb-6"
                  >
                    {answer}
                  </Typography>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="relative min-h-96 w-full lg:min-h-full">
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
