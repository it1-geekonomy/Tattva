import ModularPricing from "@/domains/modular/components/ModularPricing";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";

export default function ModularPricingPage() {
  return (
    <div className={MODULAR_PAGE}>
      <main>
        <ModularPricing />
      </main>
    </div>
  );
}