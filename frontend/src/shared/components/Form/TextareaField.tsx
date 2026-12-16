"use client";

import { useState, type ChangeEvent, type TextareaHTMLAttributes } from "react";
import Typography from "@/lib/Typography";
import FormField, { FIELD_CONTROL_CLASS, fieldErrorId } from "@/shared/components/Form/FormField";

const MAX_LENGTH = 500;

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
}

/**
 * Textarea capped at 500 characters with a live counter. Fixed height; long
 * text scrolls with the mouse wheel or touch, but no scrollbar is shown.
 */
export default function TextareaField({ id, label, required, error, onChange, ...textareaProps }: TextareaFieldProps) {
  const [value, setValue] = useState("");

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
    onChange?.(event);
  };

  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      hint={
        <Typography variant="caption" as="span" className="shrink-0 text-right font-normal text-[#494949]">
          {value.length} / {MAX_LENGTH}
        </Typography>
      }
    >
      <textarea
        id={id}
        name={id}
        required={required}
        maxLength={MAX_LENGTH}
        rows={5}
        value={value}
        onChange={handleChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? fieldErrorId(id) : undefined}
        className={`${FIELD_CONTROL_CLASS} h-40 resize-none 2xl:h-43 overflow-y-auto break-words [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        {...textareaProps}
      />
    </FormField>
  );
}
