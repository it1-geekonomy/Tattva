"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  BUDGET_FIELD,
  FORM_MESSAGES,
  TEXT_FIELDS,
  type FieldName,
} from "@/domains/getFreeEstimate/constants/estimateform";

export type Errors = Partial<Record<FieldName, string>>;
export type Status = "idle" | "submitting" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s-]{7,15}$/;
const DIGITS_ONLY_PATTERN = /^\d+$/;

/** Fields that accept digits only */
const NUMERIC_FIELDS: readonly FieldName[] = ["budget"];

export const isNumericField = (name: FieldName) => NUMERIC_FIELDS.includes(name);

export const stripNonDigits = (value: string) => value.replace(/\D/g, "");

export function validate(data: FormData): Errors {
  const errors: Errors = {};
  const get = (name: FieldName) => String(data.get(name) ?? "").trim();

  for (const { name, label } of [...TEXT_FIELDS, BUDGET_FIELD]) {
    if (!get(name)) errors[name] = `Please enter your ${label.toLowerCase()}.`;
  }

  if (!errors.email && !EMAIL_PATTERN.test(get("email"))) {
    errors.email = FORM_MESSAGES.invalidEmail;
  }
  if (!errors.phone && !PHONE_PATTERN.test(get("phone"))) {
    errors.phone = FORM_MESSAGES.invalidPhone;
  }
  if (!errors.budget && !DIGITS_ONLY_PATTERN.test(get("budget"))) {
    errors.budget = "Please enter a valid budget using numbers only.";
  }
  if (!get("propertyType")) errors.propertyType = FORM_MESSAGES.selectProperty;
  if (data.getAll("areas").length === 0) errors.areas = FORM_MESSAGES.selectArea;
  if (!get("timeline")) errors.timeline = FORM_MESSAGES.selectTimeline;

  return errors;
}

export function useEstimateForm(onSubmit?: (data: FormData) => void | Promise<void>) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status !== "success") return;
    const timer = setTimeout(() => setStatus("idle"), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    const name = target.name as FieldName;

    if (name && errors[name]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[name];
        return next;
      });
    }
    if (status === "success" || status === "error") setStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const found = validate(data);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      await onSubmit?.(data);
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return { errors, status, handleChange, handleSubmit };
}