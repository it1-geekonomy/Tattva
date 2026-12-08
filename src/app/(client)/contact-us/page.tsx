import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ModularContact } from "@/domains/modular";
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
 *   Modular → <ModularContact />  src/domains/modular/ModularContact.tsx (done)
 *   Premium → <PremiumContact />  not built yet (see TODO below)
 *
 * Premium team: build your page in its own domain folder
 * (e.g. src/domains/contact/PremiumContact.tsx), then replace the
 * notFound() line below with `return <PremiumContact />;`.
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
  if (category === "Modular") return <ModularContact />;

  // TODO (Premium team): replace with `return <PremiumContact />;`
  notFound();
}
