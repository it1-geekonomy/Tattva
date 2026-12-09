import ModularPortfolio from "@/domains/modular/components/ModularPortfolio";
import s from "@/domains/modular/modular.module.css";

export default function ModularPortfolioPage() {
  return (
    <div className={s.page}>
      <main>
        <ModularPortfolio />
      </main>
    </div>
  );
}