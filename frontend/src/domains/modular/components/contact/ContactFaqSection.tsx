"use client";

import Typography from "@/lib/Typography";
import BorderedAccordion from "@/shared/components/BorderedAccordion/BorderedAccordion";
import { CONTACT_FAQ } from "@/domains/modular/constants/contact";

export default function ContactFaqSection() {
  const { eyebrow, heading, description, items, defaultOpenId } = CONTACT_FAQ;

  return (
    <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-24">
      {/* Bottom padding keeps white space above the maroon estimate section. */}
      <div className="grid w-full grid-cols-1 gap-10 px-3 pb-10 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:px-[6.25vw] lg:pb-24">
        <div className="flex flex-col gap-2.5 lg:col-span-5">
          <Typography variant="body-lg" className="text-center font-semibold text-[#AC2A4E] uppercase lg:text-left">
            {eyebrow}
          </Typography>
          <Typography variant="display-2xl" as="h2" className="text-center font-medium text-[#494949] lg:text-left">
            {heading}
          </Typography>
          <Typography variant="h2" as="p" className="text-center font-normal text-[#494949] lg:text-left">
            {description}
          </Typography>
        </div>
        <div className="lg:col-span-7">
          <BorderedAccordion items={items} defaultOpenId={defaultOpenId} keepHeight />
        </div>
      </div>
    </section>
  );
}
