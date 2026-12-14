import type { ReactNode } from "react";
import Typography from "@/lib/Typography";
import ContactForm from "./ContactForm";
import { CONTACT } from "../constants/contact";

function InfoBlock({
  label,
  children,
  className = "pb-[clamp(20px,1.4vw,28px)]",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`border-b border-[#DEDAD1] pt-[clamp(24px,2.4vw,46px)] max-sm:pt-4 max-sm:pb-3 ${className}`}>
      <Typography
        variant="overline"
        as="h3"
        className="mb-[clamp(10px,0.9vw,18px)] font-manrope font-semibold text-[#910F33] max-sm:mb-1.5"
      >
        {label}
      </Typography>
      {children}
    </div>
  );
}

const valueClass = "break-words font-manrope font-medium text-[#292B25]";
const mutedClass = "font-manrope font-normal text-[#77776F]";

export default function ContactSection() {
  return (
    <section
      aria-labelledby="contact-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,6vw,120px)] max-sm:pt-8"
    >
      <header className="border-b border-[#DEDAD1] pb-[clamp(32px,5vw,96px)] max-sm:pb-5 max-sm:text-center">
  <Typography variant="overline" as="p" className="font-manrope font-semibold text-[#AC2A4E]">
    {CONTACT.eyebrow}
  </Typography>
  <Typography
    variant="display-3xl"
    as="h1"
    id="contact-heading"
    className="mt-[clamp(12px,1.6vw,32px)] font-manrope font-bold text-[#292B25] max-sm:mt-2"
  >
    {CONTACT.heading}
  </Typography>
  <Typography variant="body-xl" as="p" className={`mt-[clamp(12px,1.6vw,32px)] max-sm:mt-2 ${mutedClass}`}>
    {CONTACT.description}
  </Typography>
</header>

      <div className="grid items-start gap-[clamp(40px,6vw,116px)] pt-[clamp(32px,5.5vw,104px)] max-sm:gap-6 max-sm:pt-5 lg:grid-cols-[1.35fr_1fr]">
        {/* First in the markup so it shows first when stacked; right column from lg */}
        <aside className="max-lg:max-w-[clamp(280px,75vw,620px)] max-sm:max-w-none lg:order-2">
          <Typography
            variant="display-xl"
            as="h2"
            className="font-manrope font-medium !leading-none text-[#292B25]"
          >
            {CONTACT.infoHeading}
          </Typography>

          <div className="mt-[clamp(12px,1.1vw,22px)] max-sm:mt-1">
            <InfoBlock label="EMAIL US">
              <a href={`mailto:${CONTACT.email}`}>
                <Typography variant="h2" as="span" className={valueClass}>
                  {CONTACT.email}
                </Typography>
              </a>
            </InfoBlock>

            <InfoBlock label="CALL US">
              <a href={`tel:${CONTACT.phone.replace(/-/g, "")}`}>
                <Typography variant="h2" as="span" className={valueClass}>
                  {CONTACT.phone}
                </Typography>
              </a>
            </InfoBlock>

            <InfoBlock label="VISIT OUR STUDIO" className="pb-[clamp(32px,3.5vw,66px)]">
              <Typography variant="h2" as="p" className={valueClass}>
                {CONTACT.studio}
              </Typography>
              <address className="mt-[clamp(10px,1vw,18px)] not-italic max-sm:mt-1">
                <Typography
                  variant="body-xl"
                  as="p"
                  className={`max-w-[51ch] leading-[1.75] max-sm:leading-[1.6] ${mutedClass}`}
                >
                  {CONTACT.address}
                </Typography>
              </address>
            </InfoBlock>
          </div>

          <div className="pt-[clamp(32px,2.9vw,56px)] max-sm:pt-5">
            <Typography variant="display-xl" as="h2" className="font-manrope font-medium text-[#292B25]">
              {CONTACT.helpHeading}
            </Typography>
            <Typography
              variant="body-xl"
              as="p"
              className={`mt-[clamp(16px,1.6vw,30px)] leading-[1.75] max-sm:mt-2 max-sm:leading-[1.6] ${mutedClass}`}
            >
              {CONTACT.helpText}
            </Typography>
            <Typography
              variant="body-lg"
              as="p"
              className="mt-[clamp(26px,2.9vw,56px)] font-manrope font-normal text-[#910F33] max-sm:mt-4"
            >
              {CONTACT.tagline}
            </Typography>
          </div>
        </aside>

        <div className="lg:order-1">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}