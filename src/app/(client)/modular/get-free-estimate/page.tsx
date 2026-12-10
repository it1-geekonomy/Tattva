import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";

export default function ModularEstimatePage() {
  return (
    <div className={MODULAR_PAGE}>
      <main>
        <ModularEstimateForm />
      </main>
    </div>
  );
}