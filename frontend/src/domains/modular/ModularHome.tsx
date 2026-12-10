import ModularEstimateForm from "./components/ModularEstimateForm";
import ModularHero from "./components/ModularHero";
import ModularInsights from "./components/ModularInsights";
import ModularPortfolio from "./components/ModularPortfolio";
import ModularPricing from "./components/ModularPricing";
import ModularProcess from "./components/ModularProcess";
import ModularServices from "./components/ModularServices";
import ModularShowroom from "./components/ModularShowroom";
import ModularVisitBanner from "./components/ModularVisitBanner";
import { MODULAR_PAGE } from "./constants/styles";

export default function ModularHome() {
  return (
    <div className={MODULAR_PAGE}>
      <main>
        <ModularHero />
        <ModularServices />
        <ModularProcess />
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
