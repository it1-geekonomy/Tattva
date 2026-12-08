import type { InputHTMLAttributes } from "react";
import FormField, { FIELD_CONTROL_CLASS, fieldErrorId } from "@/shared/components/Form/FormField";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export default function TextField({ id, label, required, error, type = "text", ...inputProps }: TextFieldProps) {
  return (
    <FormField id={id} label={label} required={required} error={error}>
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? fieldErrorId(id) : undefined}
        className={FIELD_CONTROL_CLASS}
        {...inputProps}
      />
    </FormField>
  );
}
