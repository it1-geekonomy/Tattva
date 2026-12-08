import type { Category } from "@/shared/constants/navbar";
import ModularNavbar from "./ModularNavbar";
import PremiumNavbar from "./PremiumNavbar";

export default function Navbar({
  category = "Premium",
}: {
  category?: Category;
}) {
  return category === "Modular" ? <ModularNavbar /> : <PremiumNavbar />;
}
