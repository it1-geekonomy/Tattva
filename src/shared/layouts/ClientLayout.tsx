import { Suspense } from "react";
import { cookies } from "next/headers";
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
    <div className="min-h-screen">
      <Suspense fallback={<Navbar category="Premium" />}>
        <CategoryChrome slot="navbar" />
      </Suspense>
      {children}
      <Suspense fallback={<Footer category="Premium" />}>
        <CategoryChrome slot="footer" />
      </Suspense>
    </div>
  );
}
