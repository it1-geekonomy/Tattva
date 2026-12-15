import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CategorySwitchButton } from "@/shared/components/CategoryExperience";
import Typography from "@/lib/Typography";
import { BrandLogo } from "@/shared/components/Brand";
import {
  MODULAR_FOOTER_NAV_LINKS,
  MODULAR_SOLUTION_LINKS,
  SOCIAL_ICONS,
} from "@/shared/constants/footer";

function InstagramOutlineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[1rem]"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookOutlineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[1rem]"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function LinkedInOutlineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[1rem]"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const SOCIAL_ICON_MAP = {
  Instagram: InstagramOutlineIcon,
  Facebook: FacebookOutlineIcon,
  LinkedIn: LinkedInOutlineIcon,
} as const;

export default function ModularFooter() {
  return (
    <footer
      id="contact"
      className="bg-[#1e1f1c] py-8 text-[#ccc6bc] md:pt-[3.8125rem] md:pb-[3rem]"
    >
      <div className="mx-auto w-[90%] md:w-[87.5%] xl:max-w-[88rem]">
        <div className="grid grid-cols-2 gap-x-5 gap-y-1.5 md:grid-cols-[1.5fr_0.65fr_1.05fr_1.12fr] md:gap-[3vw]">
          <div className="contents md:block">
            <div className="max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center">
              <BrandLogo dark bordered={false} />
            </div>
            <Typography
              as="span"
              variant="overline"
              className="my-1 block font-normal text-[0.625rem] leading-[1rem] tracking-[0.125rem] text-[#B5A99A] uppercase max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center md:mt-[0.625rem] md:mb-[1.5625rem]"
            >
              By Tattva Lifespaces
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="mt-0 mb-2 block max-w-[19.4425rem] font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center md:mt-0 md:mb-[1.5rem]"
            >
              Thoughtfully crafted modular interiors that bring together
              functionality, refined aesthetics and everyday comfort.
            </Typography>
            <div className="col-start-2 row-start-9 mt-3 flex gap-[0.8em] self-center justify-self-end md:col-auto md:row-auto md:mt-0 md:self-auto md:justify-self-auto">
              {SOCIAL_ICONS.map(({ label, href }) => {
                const Icon = SOCIAL_ICON_MAP[label];
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} (opens in a new tab)`}
                    className="border border-[#f6f3ee]/25 p-[0.55em] text-[#f6f3ee]/60 transition-colors hover:border-[#f6f3ee]/50 hover:text-[#f6f3ee]"
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          <nav
            aria-label="Modular footer navigation"
            className="max-md:col-start-1 max-md:row-start-4"
          >
            <Typography
              as="span"
              variant="overline"
              className="mt-2 mb-2 block font-normal text-[0.625rem] leading-[1rem] tracking-[0.125rem] text-[#B5A99A] uppercase md:mt-0 md:mb-[1.5rem]"
            >
              Navigation
            </Typography>
            {MODULAR_FOOTER_NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="my-1.5 block font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 transition-colors hover:text-[#f6f3ee] md:my-[0.75rem]"
              >
                {label}
              </Link>
            ))}
          </nav>

          <nav
            aria-label="Modular solutions"
            className="max-md:col-start-2 max-md:row-start-4"
          >
            <Typography
              as="span"
              variant="overline"
              className="mt-2 mb-2 block font-normal text-[0.625rem] leading-[1rem] tracking-[0.125rem] text-[#B5A99A] uppercase md:mt-0 md:mb-[1.5rem]"
            >
              Our Solutions
            </Typography>
            {MODULAR_SOLUTION_LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="my-1.5 block font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 transition-colors hover:text-[#f6f3ee] md:my-[0.75rem]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="contents md:block">
            <Typography
              as="span"
              variant="overline"
              className="mt-3 mb-1.5 block font-normal text-[0.625rem] leading-[1rem] tracking-[0.125rem] text-[#B5A99A] uppercase max-md:col-span-full md:mt-0 md:mb-[1.5rem]"
            >
              Contact
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="my-1 block font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 max-md:col-span-full md:my-[0.75rem]"
            >
              <Phone
                aria-hidden="true"
                className="mr-[0.5em] inline size-[1.1em]"
              />{" "}
              Contact details to be added
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="my-1 block font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 max-md:col-span-full md:my-[0.75rem]"
            >
              <Mail
                aria-hidden="true"
                className="mr-[0.5em] inline size-[1.1em]"
              />{" "}
              Email to be added
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="my-1 block font-light text-[0.875rem] leading-[1.421875rem] tracking-normal text-[#f6f3ee]/60 max-md:col-span-full md:mt-[0.75rem] md:mb-[1.25rem]"
            >
              <MapPin
                aria-hidden="true"
                className="mr-[0.5em] inline size-[1.1em]"
              />{" "}
              Address to be added
            </Typography>
            <CategorySwitchButton
              category="Premium"
              className="cursor-pointer font-medium text-[0.8125rem] leading-[1.3rem] tracking-normal whitespace-nowrap text-[#B5A99A] transition-opacity hover:opacity-80 disabled:opacity-60 max-md:col-start-1 max-md:row-start-9 max-md:mt-3 max-md:self-center max-md:justify-self-start"
            >
              Tattva Premium →
            </CategorySwitchButton>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-[#393a36] pt-4 text-[0.75rem] font-light text-[#f6f3ee]/45 md:mt-[3.5rem] md:flex-nowrap md:justify-start md:gap-[1.25rem] md:pt-6">
          <span className="w-full md:mr-auto md:w-auto">
            © 2026 Tattva Modular, a division of Tattva Lifespaces. All rights
            reserved.
          </span>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-and-conditions">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
