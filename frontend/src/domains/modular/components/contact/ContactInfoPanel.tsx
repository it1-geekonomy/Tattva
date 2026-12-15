import { ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import { CONTACT_INFO } from "@/domains/modular/constants/contact";

/** Contact details are centred on phones and tablets, left-aligned from lg. */
const INFO_ALIGN = "text-center lg:text-left";

export default function ContactInfoPanel() {
  const { eyebrow, heading, items, map } = CONTACT_INFO;

  return (
    <div className="flex w-full flex-col gap-6 lg:h-full lg:gap-8 2xl:h-auto">
      <div className="flex flex-col gap-2.5">
        <Typography variant="body-lg" as="p" className={`${INFO_ALIGN} font-semibold text-[#AC2A4E] uppercase tracking-[0.13rem]`}>
          {eyebrow}
        </Typography>
        <Typography variant="display-2xl" as="h2" className={`${INFO_ALIGN} font-medium text-[#000000]`}>
          {heading}
        </Typography>
      </div>

      {/* Medium screens: 2 per row to shorten the stacked layout; single column again from 1024px. */}
      <dl className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-x-10 lg:grid-cols-1 lg:gap-8">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5 border-t border-[#DEDAD1] pt-3 lg:gap-2.5 lg:pt-8">
            <dt>
              <Typography variant="body-lg" as="span" className="text-left font-semibold text-[#AC2A4E] uppercase tracking-[0.13rem]">
                {item.label}
              </Typography>
            </dt>
            <dd className="flex flex-col">
              {item.lines.map((line) =>
                "href" in item && item.href ? (
                  <a key={line} href={item.href} className="w-fit transition-colors hover:text-[#AC2A4E]">
                    <Typography variant="h2" as="span" className="text-left font-normal text-[#494949] 2xl:leading-[1.75]">
                      {line}
                    </Typography>
                  </a>
                ) : (
                  <Typography key={line} variant="h2" as="span" className="text-left font-normal text-[#494949] 2xl:leading-[1.75]">
                    {line}
                  </Typography>
                ),
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col items-start gap-4 bg-[#E8E0D9] p-6 lg:mt-auto lg:p-8 2xl:mt-0">
        <Typography variant="body-lg" as="p" className="text-left font-semibold text-[#AC2A4E] uppercase tracking-[0.13rem]">
          {map.eyebrow}
        </Typography>
        <Typography variant="project" as="h3" className="text-left font-medium text-[#494949]">
          {map.title}
        </Typography>
        <Typography variant="h3" as="p" className="text-left font-normal text-[#494949]">
          {map.subtitle}
        </Typography>
        <a
          href={map.cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 w-full items-center justify-center gap-8 border border-[#626B49] bg-[#FFFFFF] px-5 py-2.5 transition-colors hover:bg-[#F5F2EF] sm:w-auto lg:h-12 2xl:h-auto 2xl:px-8 2xl:py-5"
        >
          <Typography variant="body-xl" as="span" className="text-center font-semibold text-[#292B25]">
            {map.cta.label}
          </Typography>
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-5 text-[#292B25] 2xl:size-6" />
        </a>
      </div>
    </div>
  );
}
