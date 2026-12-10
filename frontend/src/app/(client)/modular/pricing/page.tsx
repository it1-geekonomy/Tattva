import type { Metadata } from "next";
import Banner from "@/shared/components/modularbanner";
import { PRICING_BANNER } from "@/lib/constants/modularpricingbanner";
import ModularPricing from "@/domains/modular/components/ModularPricing";
import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { PRICING_PACKAGES_SECTION } from "./const/pricingpackages";
import FinerDetails from "./components/FinerDetails";
import CustomPlan from "./components/CustomPlan";

export const metadata: Metadata = {
  title: "Modular Pricing | Tattva",
  description:
    "Transparent pricing for thoughtful modular interiors, from Tattva Lifespaces.",
};

export default function ModularPricingPage() {
  return (
    <main>
      <Banner {...PRICING_BANNER} />
      <ModularPricing {...PRICING_PACKAGES_SECTION} />
      <FinerDetails />
      <CustomPlan />
      <ModularEstimateForm />
    </main>
  );
}
