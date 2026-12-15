"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import Typography from "@/lib/Typography";
import TextField from "@/shared/components/Form/TextField";
import SelectField from "@/shared/components/Form/SelectField";
import TextareaField from "@/shared/components/Form/TextareaField";
import { ENQUIRY_FORM } from "@/domains/modular/constants/contact";

type FieldName = "name" | "email" | "phone" | "message";
type FormErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_LENGTH = 10;

export default function EnquiryForm() {
  const { eyebrow, heading, fields, projectTypes, errors: messages, submitLabel, successMessage } = ENQUIRY_FORM;
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = (data: FormData): FormErrors => {
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "");
    const message = String(data.get("message") ?? "").trim();
    const result: FormErrors = {};

    if (!name) result.name = messages.nameRequired;
    if (!email) result.email = messages.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) result.email = messages.emailInvalid;
    if (phone && phone.length !== PHONE_LENGTH) result.phone = messages.phoneInvalid;
    if (!message) result.message = messages.messageRequired;
    return result;
  };

  // TODO: send the form data to the backend once the enquiry API is ready.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validate(new FormData(event.currentTarget));
    setErrors(result);
    setIsSubmitted(Object.keys(result).length === 0);

    const firstInvalid = Object.keys(result)[0];
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  };

  // Clear a field's error as soon as the visitor edits it.
  const clearError = (event: ChangeEvent<HTMLFormElement>) => {
    const name = event.target.name as FieldName;
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    setIsSubmitted(false);
  };

  // Name: letters, spaces and . ' - only (no numbers or symbols).
  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    event.target.value = event.target.value.replace(/[^\p{L}\s.'-]/gu, "");
  };

  // Phone: digits only, at most 10.
  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, PHONE_LENGTH);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={clearError}
      className="flex w-full flex-col gap-6 border border-[#DEDAD1] bg-[#FFFFFF] p-5 sm:p-6 lg:h-full xl:p-10 2xl:h-auto 2xl:gap-3 2xl:p-11"
    >
      <div className="flex flex-col gap-2.5">
        <Typography variant="body-lg" className="text-left font-semibold text-[#AC2A4E] uppercase tracking-[0.13rem]">
          {eyebrow}
        </Typography>
        <Typography variant="display-2xl" as="h2" className="text-left font-medium text-[#0D0D0D]">
          {heading}
        </Typography>
      </div>

      {/* Fields: ~43px between rows at 1536px+ (Figma ~43px, snapped to 44px). */}
      <div className="flex flex-col gap-6 2xl:gap-11">
        <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-5 2xl:gap-y-11">
          <TextField
            id="name"
            label={fields.name.label}
            placeholder={fields.name.placeholder}
            autoComplete="name"
            onChange={handleNameChange}
            required
            error={errors.name}
          />
          <TextField
            id="email"
            type="email"
            label={fields.email.label}
            placeholder={fields.email.placeholder}
            autoComplete="email"
            required
            error={errors.email}
          />
          <TextField
            id="phone"
            type="tel"
            inputMode="numeric"
            maxLength={PHONE_LENGTH}
            label={fields.phone.label}
            placeholder={fields.phone.placeholder}
            autoComplete="tel-national"
            onChange={handlePhoneChange}
            error={errors.phone}
          />
          <TextField id="subject" label={fields.subject.label} placeholder={fields.subject.placeholder} />
        </div>

        <SelectField
          id="projectType"
          label={fields.projectType.label}
          placeholder={fields.projectType.placeholder}
          options={projectTypes}
        />

        <TextareaField
          id="message"
          label={fields.message.label}
          placeholder={fields.message.placeholder}
          required
          error={errors.message}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="submit"
          className="inline-flex h-10 w-full max-w-50 cursor-pointer items-center justify-center gap-8 self-center bg-[#292B25] px-5 py-2.5 transition-opacity hover:opacity-90 sm:w-auto sm:max-w-none sm:self-auto lg:h-12 2xl:h-auto 2xl:px-8 2xl:py-5"
        >
          <Typography variant="body-xl" as="span" className="text-center font-semibold text-[#FFFFFF]">
            {submitLabel}
          </Typography>
          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-5 text-[#FFFFFF] 2xl:size-6" />
        </button>
        {isSubmitted && (
          <Typography variant="caption" as="span" role="status" className="text-left font-medium text-[#626B49]">
            {successMessage}
          </Typography>
        )}
      </div>
    </form>
  );
}
