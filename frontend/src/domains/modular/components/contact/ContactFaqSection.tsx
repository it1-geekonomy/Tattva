"use client";

import Typography from "@/lib/Typography";
import BorderedAccordion from "@/shared/components/BorderedAccordion/BorderedAccordion";
import { CONTACT_FAQ } from "@/domains/modular/constants/contact";
import { usePublicFaqs } from "@/domains/home/hooks/usePublicFaqs";

export default function ContactFaqSection() {
  const { eyebrow, heading, description } = CONTACT_FAQ;
  const { faqs, isLoading, errorMessage } = usePublicFaqs("modular");

  return (
    <section className="w-full bg-[#FFFFFF] pt-16 lg:pt-24">
      {/* Bottom padding keeps white space above the maroon estimate section. */}
      <div className="grid w-full grid-cols-1 gap-10 px-3 pb-16 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:px-[6.25vw] lg:pb-24">
        <div className="flex flex-col gap-2.5 lg:col-span-5">
          <Typography
            variant="body-lg"
            className="text-left font-semibold text-[#AC2A4E] uppercase"
          >
            {eyebrow}
          </Typography>
          <Typography
            variant="display-2xl"
            as="h2"
            className="text-left font-medium text-[#494949]"
          >
            {heading}
          </Typography>
          <Typography
            variant="h2"
            as="p"
            className="text-left font-normal text-[#494949]"
          >
            {description}
          </Typography>
        </div>
        <div className="lg:col-span-7">
          {isLoading ? (
            <p className="text-sm text-[#77776F]" role="status">
              Loading FAQs...
            </p>
          ) : errorMessage ? (
            <p className="text-sm text-[#77776F]" role="alert">
              FAQs are temporarily unavailable.
            </p>
          ) : faqs.length ? (
            <BorderedAccordion
              defaultOpenId={faqs[0].id}
              items={faqs}
              key={faqs.map((faq) => faq.id).join(":")}
            />
          ) : (
            <p className="text-sm text-[#77776F]">
              No FAQs are available right now.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
