/**
 * Shared chrome for the marketing site. Route bodies live in
 * `app/(client)/premium/*` and `app/(client)/modular/*`; middleware rewrites
 * public URLs (e.g. `/about`) to the correct tree from the Premium/Modular cookie.
 */
import { Suspense } from "react";
import { cookies } from "next/headers";
import {
  CategoryPageShell,
  CategoryTransitionProvider,
} from "@/shared/components/CategoryExperience";
import { Footer } from "@/shared/components/Footer";
import { Navbar } from "@/shared/components/Navbar";
import {
  HOME_CATEGORY_COOKIE,
  parseHomeCategory,
} from "@/shared/constants/category";

async function CategoryChrome({ slot }: { slot: "navbar" | "footer" }) {
  const cookieStore = await cookies();
  const category = parseHomeCategory(
    cookieStore.get(HOME_CATEGORY_COOKIE)?.value
  );

  return slot === "navbar" ? (
    <Navbar category={category} />
  ) : (
    <Footer category={category} />
  );
}

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CategoryTransitionProvider>
      <div className="flex min-h-screen flex-col">
        <Suspense fallback={<Navbar category="Premium" />}>
          <CategoryChrome slot="navbar" />
        </Suspense>
        <CategoryPageShell>{children}</CategoryPageShell>
        <Suspense fallback={<Footer category="Premium" />}>
          <CategoryChrome slot="footer" />
        </Suspense>
      </div>
    </CategoryTransitionProvider>
  );
}
