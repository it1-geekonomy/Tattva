import ModularPricing from "@/domains/modular/components/ModularPricing";
import s from "@/domains/modular/modular.module.css";

export default function ModularPricingPage() {
  return (
    <div className={s.page}>
      <main>
        <ModularPricing />
      </main>
    </div>
  );
}