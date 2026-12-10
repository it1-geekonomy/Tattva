import Banner from "@/shared/components/modularbanner";
import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { SERVICE_BANNER } from "@/lib/constants/modularportfoliobanner";
import PortfolioProjects from "./components/PortfolioProjects";

export default function ModularPortfolioPage() {
  return (
    <main>
      <Banner {...SERVICE_BANNER} />
      <PortfolioProjects />
      <ModularEstimateForm />
    </main>
  );
}
