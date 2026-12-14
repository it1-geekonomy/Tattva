import Image from "next/image";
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

export default function ModularFooter() {
  return (
    <footer
      id="contact"
      className="bg-[#1e1f1c] py-8 text-[#ccc6bc] md:py-[3.6vw]"
    >
      <div className="mx-auto w-[90%] md:w-[84%] xl:max-w-7xl">
        <div className="grid grid-cols-2 gap-x-5 gap-y-1.5 md:grid-cols-[1.5fr_0.65fr_1.05fr_1.12fr] md:gap-[3vw]">
          <div className="contents md:block">
            <div className="max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center">
              <BrandLogo dark />
            </div>
            <Typography
              as="span"
              variant="overline"
              className="my-1 block text-[#c4b6a6] max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center md:mt-[0.9rem] md:mb-[1.7rem]"
            >
              By Tattva Lifespaces
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="mt-0 mb-2 block max-w-xs text-[0.83em] text-[#b3afa8] max-md:col-span-full max-md:mx-auto max-md:justify-self-center max-md:text-center md:my-[1.15em]"
            >
              Thoughtfully crafted modular interiors that bring together
              functionality, refined aesthetics and everyday comfort.
            </Typography>
            <div className="col-start-2 row-start-9 mt-3 flex gap-[0.8em] self-center justify-self-end md:col-auto md:row-auto md:mt-0 md:self-auto md:justify-self-auto">
              {SOCIAL_ICONS.map(({ label, href, src }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                  className="border border-[#494740] p-[0.55em]"
                >
                  <Image
                    src={src}
                    width={18}
                    height={18}
                    alt=""
                    className="size-[1em] brightness-0 invert"
                  />
                </a>
              ))}
            </div>
          </div>

          <nav
            aria-label="Modular footer navigation"
            className="max-md:col-start-1 max-md:row-start-4"
          >
            <Typography
              as="span"
              variant="overline"
              className="mt-2 mb-2 block text-[#c4b6a6] md:mt-[0.9rem] md:mb-[1.7rem]"
            >
              Navigation
            </Typography>
            {MODULAR_FOOTER_NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="my-1.5 block text-[0.83em] text-[#b3afa8] md:my-[1.15em]"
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
              className="mt-2 mb-2 block text-[#c4b6a6] md:mt-[0.9rem] md:mb-[1.7rem]"
            >
              Our Solutions
            </Typography>
            {MODULAR_SOLUTION_LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="my-1.5 block text-[0.83em] text-[#b3afa8] md:my-[1.15em]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="contents md:block">
            <Typography
              as="span"
              variant="overline"
              className="mt-3 mb-1.5 block text-[#c4b6a6] max-md:col-span-full md:mt-[0.9rem] md:mb-[1.7rem]"
            >
              Contact
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="my-1 block text-[0.83em] text-[#b3afa8] max-md:col-span-full md:my-[1.15em]"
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
              className="my-1 block text-[0.83em] text-[#b3afa8] max-md:col-span-full md:my-[1.15em]"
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
              className="my-1 block text-[0.83em] text-[#b3afa8] max-md:col-span-full md:my-[1.15em]"
            >
              <MapPin
                aria-hidden="true"
                className="mr-[0.5em] inline size-[1.1em]"
              />{" "}
              Address to be added
            </Typography>
            <CategorySwitchButton
              category="Premium"
              className="cursor-pointer whitespace-nowrap transition-opacity hover:opacity-80 disabled:opacity-60 max-md:col-start-1 max-md:row-start-9 max-md:mt-3 max-md:self-center max-md:justify-self-start"
            >
              Tattva Premium →
            </CategorySwitchButton>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-[#393a36] pt-4 text-[0.75em] md:mt-[3vw] md:flex-nowrap md:justify-start md:gap-[0.8em] md:pt-6">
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
