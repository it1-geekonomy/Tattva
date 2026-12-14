"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Typography from "@/lib/Typography";
import {
  CONTACT,
  EMAIL_PATTERN,
  ERROR_MESSAGES,
  FIELDS,
  FORM_NOTES,
  INPUT_CLASS,
  MIN_MESSAGE_LENGTH,
  NAME_PATTERN,
  REQUIRED_MESSAGES,
  type Errors,
  type FieldName,
} from "../constants/contact";

const SUCCESS_DURATION_MS = 5000;

function validate(name: FieldName, rawValue: string): string {
  const value = rawValue.trim();

  if (!value) return REQUIRED_MESSAGES[name];

  if ((name === "firstName" || name === "lastName") && !NAME_PATTERN.test(value)) {
    return ERROR_MESSAGES.name;
  }
  if (name === "email" && !EMAIL_PATTERN.test(value)) {
    return ERROR_MESSAGES.email;
  }
  if (name === "message" && value.length < MIN_MESSAGE_LENGTH) {
    return ERROR_MESSAGES.message;
  }
  return "";
}

export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  // Hide the success message after 5 seconds
  useEffect(() => {
    if (!submitted) return;
    const timer = window.setTimeout(() => setSubmitted(false), SUCCESS_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [submitted]);

  // Re-check a field while typing, only after it has shown an error
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = event.target.name as FieldName;
    const { value } = event.target;
    setSubmitted(false);
    setErrors((prev) => (prev[name] ? { ...prev, [name]: validate(name, value) } : prev));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const nextErrors: Errors = {};
    FIELDS.forEach(({ name }) => {
      const error = validate(name, String(data.get(name) ?? ""));
      if (error) nextErrors[name] = error;
    });
    setErrors(nextErrors);

    const firstInvalid = FIELDS.find(({ name }) => nextErrors[name]);
    if (firstInvalid) {
      setSubmitted(false);
      form.querySelector<HTMLElement>(`[name="${firstInvalid.name}"]`)?.focus();
      return;
    }

    // TODO: send `data` to your API here, and show success only if it succeeds
    form.reset();
    setSubmitted(true);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="bg-[#F5F2EC] p-[clamp(20px,2.6vw,52px)]">
      <Typography variant="h1" as="h2" className="font-manrope font-medium text-[#292B25]">
        {CONTACT.formHeading}
      </Typography>

      <div className="mt-[clamp(20px,2vw,36px)] grid grid-cols-1 items-start gap-x-[clamp(12px,1.2vw,24px)] gap-y-[clamp(16px,2vw,36px)] sm:grid-cols-2">
        {FIELDS.map(({ name, label, wide, type, required, ...field }) => {
          const error = errors[name];
          const errorId = `${name}-error`;
          const controlProps = {
            ...field,
            id: name,
            name,
            required,
            onChange: handleChange,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? errorId : undefined,
          };
          const controlClass = `${INPUT_CLASS} block w-full ${
            error ? "border-[#D32F2F]" : "border-[#DEDAD1]"
          }`;

          return (
            <div
              key={name}
              className={`flex flex-col gap-[clamp(6px,0.6vw,12px)] ${wide ? "sm:col-span-2" : ""}`}
            >
              <label htmlFor={name}>
                <Typography variant="body-sm" as="span" className="font-manrope font-semibold text-[#292B25]">
                  {label}
                  {required && " *"}
                </Typography>
              </label>

              {/* The field and its placeholder inherit the body-16 size */}
              <Typography variant="body-16" as="span" className="block">
                {type === "textarea" ? (
                  <textarea {...controlProps} rows={4} className={`${controlClass} resize-y`} />
                ) : (
                  <input {...controlProps} type={type} className={controlClass} />
                )}
              </Typography>

              {error && (
                <Typography
                  variant="body-sm"
                  as="p"
                  id={errorId}
                  className="font-manrope font-medium text-[#D32F2F]"
                >
                  {error}
                </Typography>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className="mt-[clamp(20px,2vw,40px)] cursor-pointer bg-[#910F33] px-[clamp(20px,2vw,36px)] py-[clamp(10px,1vw,18px)] text-[#FFFFFF] max-sm:mx-auto max-sm:block"
      >
        <Typography variant="body-sm" as="span" className="font-manrope font-semibold text-[#FFFFFF]">
          Send message{" "}
          <span aria-hidden="true" className="ml-[clamp(8px,1vw,16px)]">→</span>
        </Typography>
      </button>

      <div role="status">
        {submitted && (
          <Typography
            variant="body-lg"
            as="p"
            className="mt-[clamp(12px,1.2vw,20px)] font-manrope font-medium text-[#2E7D32] max-md:text-center"
          >
            Thank you! We’ll reach out to you soon.
          </Typography>
        )}
      </div>

      <div className="mt-[clamp(16px,1.6vw,28px)] flex flex-col gap-[clamp(8px,1vw,16px)]">
        {FORM_NOTES.map((note) => (
          <Typography key={note} variant="body-lg" as="p" className="font-manrope font-light text-[#77776F]">
            {note}
          </Typography>
        ))}
      </div>
    </form>
  );
}