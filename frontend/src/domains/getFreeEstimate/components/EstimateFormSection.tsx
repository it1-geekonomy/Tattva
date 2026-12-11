import EstimateForm, { type EstimateFormProps } from "./estimate-form";
import EstimateInfo from "./estimate-info";

export default function EstimateFormSection({ onSubmit }: EstimateFormProps) {
  return (
    <section
      aria-labelledby="estimate-form-heading"
      className="w-full bg-[#F6F3EE] px-[clamp(20px,6.04vw,116px)] pt-[clamp(40px,5vw,96px)]"
    >
      <div className="grid gap-[clamp(32px,3.3vw,64px)] lg:grid-cols-2">
        <EstimateInfo />
        <EstimateForm onSubmit={onSubmit} />
      </div>
    </section>
  );
}