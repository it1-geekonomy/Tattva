import ModularPortfolio from "@/domains/modular/components/ModularPortfolio";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";

export default function ModularPortfolioPage() {
  return (
    <div className={MODULAR_PAGE}>
      <main>
        <ModularPortfolio />
      </main>
    </div>
  );
}