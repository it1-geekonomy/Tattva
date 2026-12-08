import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import FormField, { FIELD_CONTROL_CLASS } from "@/shared/components/Form/FormField";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  placeholder: string;
  options: readonly string[];
}

export default function SelectField({
  id,
  label,
  placeholder,
  options,
  required,
  ...selectProps
}: SelectFieldProps) {
  return (
    <FormField id={id} label={label} required={required}>
      <div className="relative w-full">
        <select
          id={id}
          name={id}
          required={required}
          defaultValue=""
          className={`${FIELD_CONTROL_CLASS} cursor-pointer appearance-none pr-12`}
          {...selectProps}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className="pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-[#494949]"
        />
      </div>
    </FormField>
  );
}
