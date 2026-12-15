import type { ReactNode } from "react";
import Typography from "@/lib/Typography";

export const FIELD_CONTROL_CLASS =
  "w-full border border-[#DEDAD1] bg-[#F5F2EF] px-4 py-3.5 text-sm text-ellipsis text-[#494949] outline-none transition-colors placeholder:text-[#494949] focus:border-[#AC2A4E] aria-invalid:border-[#AC2A4E] sm:text-base xl:px-5 xl:py-4 2xl:py-5 2xl:text-xl 2xl:leading-8";

export const fieldErrorId = (id: string) => `${id}-error`;

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  /** Validation message shown under the control. */
  error?: string;
  children: ReactNode;
  /** Optional line under the control, e.g. a character counter. */
  hint?: ReactNode;
}

/** Label + control wrapper shared by every form field. */
export default function FormField({ id, label, required, error, children, hint }: FormFieldProps) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-2.5">
      <label htmlFor={id}>
        <Typography variant="body-xl" as="span" className="text-left font-semibold text-[#494949]">
          {label}
          {required && <span className="text-[#AC2A4E]"> *</span>}
        </Typography>
      </label>
      {children}
      {(error || hint) && (
        <div className="flex items-start justify-between gap-4">
          {error ? (
            <Typography
              id={fieldErrorId(id)}
              variant="caption"
              as="span"
              role="alert"
              className="text-left font-medium text-[#AC2A4E]"
            >
              {error}
            </Typography>
          ) : (
            <span />
          )}
          {hint}
        </div>
      )}
    </div>
  );
}
