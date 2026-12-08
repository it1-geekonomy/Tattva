import ModularEstimateForm from "./components/ModularEstimateForm";
import ModularHero from "./components/ModularHero";
import ModularInsights from "./components/ModularInsights";
import ModularPortfolio from "./components/ModularPortfolio";
import ModularPricing from "./components/ModularPricing";
import ModularProcess from "./components/ModularProcess";
import ModularServices from "./components/ModularServices";
import ModularShowroom from "./components/ModularShowroom";
import ModularSolutions from "./components/ModularSolutions";
import ModularVisitBanner from "./components/ModularVisitBanner";
import s from "./modular.module.css";

export default function ModularHome() {
  return (
    <div className={s.page}>
      <main>
        <ModularHero />
        <ModularSolutions />
        <ModularProcess />
        <ModularServices />
        <ModularPricing />
        <ModularPortfolio />
        <ModularShowroom />
        <ModularInsights />
        <ModularVisitBanner />
        <ModularEstimateForm />
      </main>
    </div>
  );
}
