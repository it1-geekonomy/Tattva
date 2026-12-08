import type { Category } from "@/shared/constants/navbar";
import ModularFooter from "./ModularFooter";
import PremiumFooter from "./PremiumFooter";

export default function Footer({
  category = "Premium",
}: {
  category?: Category;
}) {
  return category === "Modular" ? <ModularFooter /> : <PremiumFooter />;
}
