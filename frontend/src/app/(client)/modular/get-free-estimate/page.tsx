import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import s from "@/domains/modular/modular.module.css";
import BannerSection from "@/domains/getFreeEstimate/components/banner";
import EstimateFormSection from "@/domains/getFreeEstimate/components/EstimateFormSection";
import HowItWorks from "@/domains/getFreeEstimate/components/howitWorks";

export default function ModularEstimatePage() {
  return (
    <main className="w-full">
      <BannerSection />
      <EstimateFormSection />
      <HowItWorks />
      <div className={s.page}>
        <ModularEstimateForm />
      </div>
    </main>
  );
}