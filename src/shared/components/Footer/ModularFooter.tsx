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
import s from "./ModularFooter.module.css";

export default function ModularFooter() {
  return (
    <footer id="contact" className={s.footer}>
      <div className={s.wrap}>
        <div className={s.footerGrid}>
          <div className={s.brandCol}>
            <BrandLogo dark />
            <Typography
              as="span"
              variant="overline"
              className="block text-inherit"
            >
              By Tattva Lifespaces
            </Typography>
            <Typography as="p" variant="body-lg" className="text-inherit">
              Thoughtfully crafted modular interiors that bring together
              functionality, refined aesthetics and everyday comfort.
            </Typography>
            <div className={s.social}>
              {SOCIAL_ICONS.map(({ label, href, src }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                >
                  <Image src={src} width={18} height={18} alt="" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Modular footer navigation">
            <Typography
              as="span"
              variant="overline"
              className="block text-inherit"
            >
              Navigation
            </Typography>
            {MODULAR_FOOTER_NAV_LINKS.map(({ label, href }) => (
              <Link key={label} href={href}>
                {label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Modular solutions">
            <Typography
              as="span"
              variant="overline"
              className="block text-inherit"
            >
              Our Solutions
            </Typography>
            {MODULAR_SOLUTION_LINKS.map(({ label, href }) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>

          <div className={s.contactCol}>
            <Typography
              as="span"
              variant="overline"
              className="block text-inherit"
            >
              Contact
            </Typography>
            <Typography as="p" variant="body-lg" className="text-inherit">
              <Phone aria-hidden="true" /> Contact details to be added
            </Typography>
            <Typography as="p" variant="body-lg" className="text-inherit">
              <Mail aria-hidden="true" /> Email to be added
            </Typography>
            <Typography as="p" variant="body-lg" className="text-inherit">
              <MapPin aria-hidden="true" /> Address to be added
            </Typography>
            <CategorySwitchButton
              category="Premium"
              className="cursor-pointer whitespace-nowrap transition-opacity hover:opacity-80 disabled:opacity-60"
            >
              Tattva Premium →
            </CategorySwitchButton>
          </div>
        </div>

        <div className={s.legal}>
          <span>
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
