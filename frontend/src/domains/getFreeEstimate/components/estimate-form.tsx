"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Typography from "@/lib/Typography";
import {
  AREAS,
  BUDGET_FIELD,
  ESTIMATE_FORM_COPY,
  FORM_MESSAGES,
  PROPERTY_TYPES,
  TEXT_FIELDS,
  TIMELINES,
  type FieldName,
  type TextFieldConfig,
} from "@/domains/getFreeEstimate/constants/estimateform";
import { isNumericField, stripNonDigits, useEstimateForm, type Status } from "@/domains/getFreeEstimate/constants/form-logic";

const OTHER_OPTION = "Other";

const CONTROL_CLASS =
  "w-full rounded-[2px] border border-[#DBD6D3] bg-white px-[clamp(10px,0.95vw,14px)] font-manrope text-[clamp(12px,0.9vw,14px)] font-normal text-[#494949] outline-none transition-colors placeholder:text-[#706C6B] focus:border-[#AC2A4E] focus-visible:ring-1 focus-visible:ring-[#AC2A4E] aria-invalid:border-[#C62828] aria-invalid:focus-visible:ring-[#C62828]";

const CONTROL_HEIGHT = "h-[clamp(38px,2.9vw,44px)]";

function ErrorMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <div id={id} role="alert">
      <Typography variant="body-sm" as="p" className="font-manrope font-normal normal-case text-[#C62828]">
        {message}
      </Typography>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-[clamp(6px,0.55vw,8px)] ${className ?? ""}`}>
      <label htmlFor={id}>
        <Typography variant="micro" as="span" className="font-manrope font-normal normal-case text-[#494949]">
          {label} <span aria-hidden="true">*</span>
        </Typography>
      </label>
      {children}
      <ErrorMessage id={`${id}-error`} message={error} />
    </div>
  );
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-[clamp(10px,0.95vw,14px)] top-1/2 size-[clamp(10px,0.8vw,12px)] -translate-y-1/2 text-[#706C6B]"
    >
      <path d="m2 4.5 4 4 4-4" />
    </svg>
  );
}

function TextField({
  field: { name, label, type, autoComplete },
  error,
}: {
  field: TextFieldConfig;
  error?: string;
}) {
  const id = `estimate-${name}`;
  // Phone fields (type "tel" or named "phone") accept digits only
  const numeric = isNumericField(name) || type === "tel" || name === "phone";

  const handleInput = numeric
    ? (event: FormEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        const cleaned = stripNonDigits(input.value);
        if (cleaned !== input.value) input.value = cleaned;
      }
    : undefined;

  return (
    <Field id={id} label={label} error={error}>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={numeric ? "numeric" : undefined}
        pattern={numeric ? "[0-9]*" : undefined}
        onInput={handleInput}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${CONTROL_CLASS} ${CONTROL_HEIGHT}`}
      />
    </Field>
  );
}

function SelectField({
  name,
  label,
  placeholder,
  options,
  error,
  className,
  allowOther = false,
}: {
  name: FieldName;
  label: string;
  placeholder: string;
  options: readonly string[];
  error?: string;
  className?: string;
  allowOther?: boolean;
}) {
  const id = `estimate-${name}`;
  const listId = `${id}-list`;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOther, setIsOther] = useState(false);
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const allOptions = allowOther
    ? [...options.filter((option) => option !== OTHER_OPTION), OTHER_OPTION]
    : options;

  // Clear the dropdown when the form is reset
  useEffect(() => {
    const form = wrapperRef.current?.closest("form");
    if (!form) return;

    const handleReset = () => {
      setIsOther(false);
      setSelected("");
      setOpen(false);
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  const openList = () => {
    setActive(Math.max(allOptions.indexOf(selected), 0));
    setOpen(true);
  };

  // Set the hidden select and fire "change", so the form logic still runs
  const choose = (option: string) => {
    const select = selectRef.current;
    if (!select) return;
    select.value = option;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;

    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!open) return openList();
      const step = key === "ArrowDown" ? 1 : -1;
      setActive((i) => Math.max(0, Math.min(i + step, allOptions.length - 1)));
      return;
    }
    if (!open) return;

    if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(allOptions[active]);
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      setActive(key === "Home" ? 0 : allOptions.length - 1);
    } else if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  const controlProps = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };

  return (
    <Field id={id} label={label} error={error} className={className}>
      <div ref={wrapperRef} className="relative">
        {isOther ? (
          <>
            {/* Takes the dropdown's place, so the typed value shows in the same box */}
            <input
              {...controlProps}
              name={name}
              type="text"
              autoFocus
              maxLength={60}
              placeholder={`Type your ${label.toLowerCase()}`}
              className={`${CONTROL_CLASS} ${CONTROL_HEIGHT} pr-[clamp(36px,3vw,44px)]`}
            />
            <button
              type="button"
              onClick={() => {
                setSelected("");
                setIsOther(false);
              }}
              aria-label={`Show ${label.toLowerCase()} options`}
              className="absolute inset-y-0 right-0 w-[clamp(36px,3vw,44px)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#AC2A4E]"
            >
              <Chevron />
            </button>
          </>
        ) : (
          <>
            {/* Hidden select holds the value that gets submitted */}
            <select
              ref={selectRef}
              name={name}
              defaultValue=""
              tabIndex={-1}
              aria-hidden="true"
              onFocus={() => buttonRef.current?.focus()}
              onChange={(event) => {
                setSelected(event.target.value);
                setIsOther(allowOther && event.target.value === OTHER_OPTION);
              }}
              className="sr-only"
            >
              <option value="" disabled hidden>
                {placeholder}
              </option>
              {allOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <button
              {...controlProps}
              ref={buttonRef}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={open ? `${listId}-${active}` : undefined}
              onClick={() => (open ? setOpen(false) : openList())}
              onKeyDown={handleKeyDown}
              onKeyUp={(event) => event.key === " " && event.preventDefault()}
              onBlur={() => setOpen(false)}
              className={`${CONTROL_CLASS} ${CONTROL_HEIGHT} cursor-pointer pr-[clamp(30px,2.6vw,40px)] text-left`}
            >
              <span className={`block truncate ${selected ? "" : "text-[#706C6B]"}`}>
                {selected || placeholder}
              </span>
            </button>
            <Chevron />

            <ul
              id={listId}
              role="listbox"
              aria-label={label}
              hidden={!open}
              className="absolute left-0 top-full z-20 mt-1 w-full rounded-[2px] border border-[#DBD6D3] bg-white py-1 shadow-lg"
            >
              {allOptions.map((option, i) => (
                <li
                  key={option}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={option === selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(option)}
                  className={`cursor-pointer px-[clamp(10px,0.95vw,14px)] py-2 font-manrope text-[clamp(12px,0.9vw,14px)] ${
                    i === active
                      ? "bg-[#AC2A4E] text-white"
                      : option === selected
                        ? "bg-[#F5E9E5] text-[#494949]"
                        : "text-[#494949]"
                  }`}
                >
                  {option}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Field>
  );
}

function AreaCheckbox({ value }: { value: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-[clamp(6px,0.5vw,8px)]">
      <input type="checkbox" name="areas" value={value} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="flex size-[clamp(12px,0.9vw,14px)] shrink-0 items-center justify-center rounded-[2px] border border-[#DBD6D3] bg-white text-white transition-colors peer-checked:border-[#AC2A4E] peer-checked:bg-[#AC2A4E] peer-focus-visible:ring-2 peer-focus-visible:ring-[#AC2A4E] peer-focus-visible:ring-offset-1 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-[70%]">
          <path d="m2 5.2 2 2 4-4.4" />
        </svg>
      </span>
      <Typography variant="micro" as="span" className="font-manrope font-normal normal-case text-[#494949]">
        {value}
      </Typography>
    </label>
  );
}

function AreasFieldset({ error }: { error?: string }) {
  return (
    <fieldset
      aria-describedby={error ? "estimate-areas-error" : undefined}
      className="flex flex-col gap-[clamp(6px,0.55vw,8px)] sm:col-span-2"
    >
      <legend className="mb-[clamp(6px,0.55vw,8px)]">
        <Typography variant="micro" as="span" className="font-manrope font-normal normal-case text-[#494949]">
          Areas Required <span aria-hidden="true">*</span>
        </Typography>
      </legend>
      <div className="flex flex-wrap gap-x-[clamp(12px,1.2vw,18px)] gap-y-[clamp(8px,0.8vw,12px)]">
        {AREAS.map((area) => (
          <AreaCheckbox key={area} value={area} />
        ))}
      </div>
      <ErrorMessage id="estimate-areas-error" message={error} />
    </fieldset>
  );
}

function SubmitSection({ status }: { status: Status }) {
  const copy = ESTIMATE_FORM_COPY;
  const isSubmitting = status === "submitting";

  return (
    <>
      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
className="inline-flex h-[clamp(40px,3.1vw,48px)] w-full max-w-[clamp(240px,60vw,320px)] items-center justify-center gap-[clamp(6px,0.5vw,8px)] self-center bg-[#AC2A4E] text-[#FFFFFF] transition-colors hover:bg-[#932242] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AC2A4E] disabled:cursor-not-allowed disabled:opacity-70 lg:h-10 lg:max-w-[360px]"
      >
        <Typography variant="body-lg" as="span" className="font-manrope font-semibold uppercase text-[#FFFFFF] lg:!text-[14px]">
          {copy.submitLabel}
        </Typography>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-[clamp(14px,1.15vw,18px)] lg:size-3.5"
        >
          <path d="M3 9 9 3M4 3h5v5" />
        </svg>
      </button>

      {status === "success" && (
        <div role="status">
          <Typography
            variant="body-sm"
            as="p"
            className="text-center font-manrope font-medium normal-case text-[#2E7D32] lg:text-left"
          >
            {FORM_MESSAGES.success}
          </Typography>
        </div>
      )}
      {status === "error" && (
        <div role="alert">
          <Typography variant="body-sm" as="p" className="text-center font-manrope font-medium normal-case text-[#C62828]">
            {FORM_MESSAGES.failure}
          </Typography>
        </div>
      )}

      <Typography
        variant="micro"
        as="p"
        className="text-center font-manrope font-normal normal-case text-[#706C6B] lg:text-left"
      >
        {copy.disclaimer}
      </Typography>
    </>
  );
}

export interface EstimateFormProps {
  onSubmit?: (data: FormData) => void | Promise<void>;
}

export default function EstimateForm({ onSubmit }: EstimateFormProps) {
  const copy = ESTIMATE_FORM_COPY;
  const { errors, status, handleChange, handleSubmit } = useEstimateForm(onSubmit);

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      aria-label={copy.heading}
      className="flex flex-col gap-[clamp(14px,1.4vw,22px)] border border-[#DBD6D3] bg-white p-[clamp(20px,2.4vw,36px)]"
    >
      <div className="flex flex-col gap-[clamp(6px,0.6vw,10px)]">
        <Typography variant="overline" as="p" className="font-manrope font-semibold uppercase text-[#AC2A4E]">
          {copy.label}
        </Typography>
        <Typography variant="subtitle" as="h3" className="font-manrope font-medium text-[#494949]">
          {copy.heading}
        </Typography>
        <Typography variant="micro" as="p" className="font-manrope font-normal normal-case text-[#706C6B]">
          {copy.description}
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-x-[clamp(12px,1.3vw,20px)] gap-y-[clamp(14px,1.4vw,22px)] sm:grid-cols-2">
        {TEXT_FIELDS.map((field) => (
          <TextField key={field.name} field={field} error={errors[field.name]} />
        ))}

        <SelectField
          name="propertyType"
          label="Property Type"
          placeholder="Select property type"
          options={PROPERTY_TYPES}
          error={errors.propertyType}
          allowOther
        />
        <TextField field={BUDGET_FIELD} error={errors.budget} />

        <AreasFieldset error={errors.areas} />

        <SelectField
          name="timeline"
          label="Preferred Timeline"
          placeholder="When would you like to begin?"
          options={TIMELINES}
          error={errors.timeline}
          className="sm:col-span-2"
        />

        <div className="flex flex-col gap-[clamp(6px,0.55vw,8px)] sm:col-span-2">
          <label htmlFor="estimate-requirements">
            <Typography variant="micro" as="span" className="font-manrope font-normal normal-case text-[#494949]">
              Additional Requirements
            </Typography>
          </label>
          <textarea
            id="estimate-requirements"
            name="requirements"
            rows={4}
            className={`${CONTROL_CLASS} min-h-[clamp(80px,7vw,112px)] resize-y py-[clamp(8px,0.8vw,12px)]`}
          />
        </div>
      </div>

      <SubmitSection status={status} />
    </form>
  );
}