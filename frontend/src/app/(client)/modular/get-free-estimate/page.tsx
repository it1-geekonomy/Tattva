import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";
import BannerSection from "@/domains/getFreeEstimate/components/banner";
import EstimateFormSection from "@/domains/getFreeEstimate/components/EstimateFormSection";
import HowItWorks from "@/domains/getFreeEstimate/components/howitWorks";

export default function ModularEstimatePage() {
  return (
    <main className="w-full">
      <BannerSection />
      <EstimateFormSection />
      <HowItWorks />
      <div className={MODULAR_PAGE}>
        <ModularEstimateForm />
      </div>
    </main>
  );
}
