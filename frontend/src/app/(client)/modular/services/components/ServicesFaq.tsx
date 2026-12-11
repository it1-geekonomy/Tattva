"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import Typography from "@/lib/Typography";
import { servicesFaq } from "../const/servicesfaq";
import { usePublicFaqs } from "@/domains/home/hooks/usePublicFaqs";

export default function ServicesFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const id = useId();
  const { faqs, isLoading, errorMessage } = usePublicFaqs("modular");

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="grid bg-[#292B25] lg:min-h-[50rem] lg:grid-cols-[1.055fr_0.945fr]"
    >
      <div className="px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-20">
        <Typography
          as="p"
          variant="overline"
          className="pb-5 sm:pb-8 text-white"
        >
          {servicesFaq.eyebrow}
        </Typography>
        <Typography
          id={`${id}-heading`}
          as="h2"
          variant="display-xl"
          className="pb-5 sm:pb-10 font-normal text-white"
        >
          {servicesFaq.heading.firstLine}
          <br />
          {servicesFaq.heading.secondLine}
        </Typography>
        <Typography
          as="p"
          variant="body-xl"
          className="pb-8 sm:pb-16 text-white"
        >
          {servicesFaq.description}
        </Typography>

        <div className="flex flex-col gap-5">
          {isLoading ? (
            <p className="text-sm text-white/75" role="status">
              Loading FAQs...
            </p>
          ) : errorMessage ? (
            <p className="text-sm text-white/75" role="alert">
              FAQs are temporarily unavailable.
            </p>
          ) : faqs.length ? (
            faqs.map(({ id: faqId, question, answer }, index) => {
              const isOpen = openIndex === index;
              const buttonId = `${id}-question-${index}`;
              const panelId = `${id}-answer-${index}`;

              return (
                <div key={faqId} className="border border-white/25">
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
                      className="flex w-full cursor-pointer items-center justify-between gap-6 px-6 py-6 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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
                      className="px-6 pb-6 text-white"
                    >
                      {answer}
                    </Typography>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-white/75">
              No FAQs are available right now.
            </p>
          )}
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
