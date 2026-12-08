import { Suspense } from "react";
import { cookies } from "next/headers";
import { PremiumHome } from "@/domains/home";
import { ModularHome } from "@/domains/modular";
import {
  HOME_CATEGORY_COOKIE,
  parseHomeCategory,
} from "@/shared/constants/category";

export default function HomePage() {
  return (
    <Suspense fallback={<PremiumHome />}>
      <SelectedHome />
    </Suspense>
  );
}

async function SelectedHome() {
  const cookieStore = await cookies();
  const category = parseHomeCategory(
    cookieStore.get(HOME_CATEGORY_COOKIE)?.value
  );
  return category === "Modular" ? <ModularHome /> : <PremiumHome />;
}
