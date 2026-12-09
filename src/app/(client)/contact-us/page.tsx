import { Suspense } from "react";
import { cookies } from "next/headers";
import { ModularContact } from "@/domains/modular";
import Bannersection from "@/domains/contact/components/banner";
import Contactsection from "@/domains/contact/components/ContactSection";
import CTAsection from "@/domains/contact/components/CTAsection";
import FAQsection from "@/domains/home/components/FaqSection";
import MeaningfulCtaSection from "@/domains/home/components/MeaningfulCtaSection";
import {
  HOME_CATEGORY_COOKIE,
  parseHomeCategory,
} from "@/shared/constants/category";

/**
 * /contact-us — shared route for BOTH Contact Us pages.
 *
 * The navbar Premium/Modular toggle (cookie) decides which page renders,
 * the same way app/(client)/page.tsx switches PremiumHome / ModularHome:
 *
 *   Modular → <ModularContact />  src/domains/modular/ModularContact.tsx
 *   Premium → <PremiumContact />  sections from src/domains/contact (below)
 *
 * Do not create a second contact-us/page.tsx.
 */
export default function ContactUsPage() {
  return (
    <Suspense fallback={null}>
      <SelectedContact />
    </Suspense>
  );
}

async function SelectedContact() {
  const cookieStore = await cookies();
  const category = parseHomeCategory(
    cookieStore.get(HOME_CATEGORY_COOKIE)?.value
  );
  return category === "Modular" ? <ModularContact /> : <PremiumContact />;
}

function PremiumContact() {
  return (
    <main>
      <Bannersection />
      <Contactsection />
      <CTAsection />
      <FAQsection />
      <MeaningfulCtaSection />
    </main>
  );
}
