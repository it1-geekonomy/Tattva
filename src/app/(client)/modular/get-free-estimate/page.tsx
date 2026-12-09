import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import s from "@/domains/modular/modular.module.css";

export default function ModularEstimatePage() {
  return (
    <div className={s.page}>
      <main>
        <ModularEstimateForm />
      </main>
    </div>
  );
}