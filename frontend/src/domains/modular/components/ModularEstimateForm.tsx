"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { CircleCheck } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { solutions } from "../constants/home";
import { MODULAR_BUTTON, MODULAR_WRAP } from "../constants/styles";

const ESTIMATE_HIGHLIGHTS = [
  "No obligation, no pressure — just a tailored consultation.",
  "Get guidance on materials, layout and approximate scope.",
  "Backed by Tattva Lifespaces — end-to-end execution, one team.",
] as const;

const INPUT_CLASS =
  "mt-[0.6em] block w-full border border-[#d8d1c6] bg-transparent px-3 py-2.5 text-[clamp(0.75rem,0.2vw+0.7rem,0.9375rem)] font-normal placeholder:text-[clamp(0.7rem,0.2vw+0.65rem,0.875rem)] lg:px-[1em] lg:py-[0.9em]";

const LABEL_CLASS =
  "mb-[1.4em] block min-w-0 flex-1 text-[clamp(0.75rem,0.15vw+0.7rem,0.875rem)] font-semibold";

type FieldName = "name" | "phone" | "email" | "projectType" | "message";
type FormErrors = Partial<Record<FieldName, string>>;

export default function ModularEstimateForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!name.trim()) nextErrors.name = "Please enter your full name.";
    if (!phone.trim()) nextErrors.phone = "Please enter your phone number.";
    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!projectType) nextErrors.projectType = "Please select a project type.";
    if (!message.trim()) {
      nextErrors.message = "Please enter your project requirements.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);
    setName("");
    setPhone("");
    setEmail("");
    setProjectType("");
    setMessage("");
  };

  const clearError = (field: FieldName) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitted) setSubmitted(false);
  };

  return (
    <section
      className="bg-[#67182e] py-9 text-white md:py-[4.5vw]"
      id="estimate"
    >
      <div
        className={cn(
          MODULAR_WRAP,
          "grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_1.12fr] md:gap-[8vw]"
        )}
      >
        <div className="text-center md:text-left">
          <Typography
            as="span"
            variant="label-12"
            className="mb-[1.2em] block text-[#B5A99A] uppercase"
          >
            Get Started
          </Typography>
          <Typography as="h2" variant="heading-44" className="text-inherit">
            Get Your Free Estimate
          </Typography>
          <Typography
            as="p"
            variant="body-16"
            className="mx-auto my-[2em] w-full max-w-md text-[#dfc6ce] md:mx-0"
          >
            Tell us about your space and requirements. Our team will help you
            explore the right modular solution.
          </Typography>
          <div className="relative mx-auto my-[2em] aspect-[456/322] w-full max-w-md overflow-hidden md:mx-0">
            <Image
              src="/images/modular/estimate.webp"
              fill
              sizes="(max-width: 48rem) 90vw, 28.5rem"
              alt="A contemporary entrance with a burgundy feature wall"
              className="object-cover"
            />
          </div>
          <ul className="mx-auto w-fit max-w-md text-left md:mx-0">
            {ESTIMATE_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="mt-[1em] flex items-start gap-3 text-[#dfc6ce]"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="mt-[0.15em] size-[1.2em] flex-none text-[#B5A99A]"
                />
                <Typography as="span" variant="body-15" className="text-inherit">
                  {item}
                </Typography>
              </li>
            ))}
          </ul>
        </div>

        <form
          aria-label="Free estimate"
          noValidate
          onSubmit={handleSubmit}
          className="bg-[#fcfaf7] p-6 text-[#292a27] md:p-[2.1vw]"
        >
          <label className={LABEL_CLASS}>
            Full Name <span className="text-red-600">*</span>
            <input
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError("name");
              }}
              aria-invalid={Boolean(errors.name)}
              className={cn(INPUT_CLASS, errors.name && "border-red-600")}
            />
            {errors.name && (
              <span className="mt-1 block text-xs font-normal text-red-600">
                {errors.name}
              </span>
            )}
          </label>

          <div className="block md:flex md:gap-[1.2rem]">
            <label className={LABEL_CLASS}>
              Phone Number <span className="text-red-600">*</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+91 00000 00000"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearError("phone");
                }}
                aria-invalid={Boolean(errors.phone)}
                className={cn(INPUT_CLASS, errors.phone && "border-red-600")}
              />
              {errors.phone && (
                <span className="mt-1 block text-xs font-normal text-red-600">
                  {errors.phone}
                </span>
              )}
            </label>

            <label className={LABEL_CLASS}>
              Email Address <span className="text-red-600">*</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                aria-invalid={Boolean(errors.email)}
                className={cn(INPUT_CLASS, errors.email && "border-red-600")}
              />
              {errors.email && (
                <span className="mt-1 block text-xs font-normal text-red-600">
                  {errors.email}
                </span>
              )}
            </label>
          </div>

          <label className={LABEL_CLASS}>
            Project Type <span className="text-red-600">*</span>
            <select
              name="projectType"
              value={projectType}
              onChange={(e) => {
                setProjectType(e.target.value);
                clearError("projectType");
              }}
              aria-invalid={Boolean(errors.projectType)}
              className={cn(
                INPUT_CLASS,
                errors.projectType && "border-red-600"
              )}
            >
              <option value="" disabled>
                Select a project type
              </option>
              {solutions.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.projectType && (
              <span className="mt-1 block text-xs font-normal text-red-600">
                {errors.projectType}
              </span>
            )}
          </label>

          <label className={LABEL_CLASS}>
            Message / Project Requirements{" "}
            <span className="text-red-600">*</span>
            <textarea
              name="message"
              placeholder="Tell us about your space, timeline and what you’re looking for…"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearError("message");
              }}
              aria-invalid={Boolean(errors.message)}
              className={cn(
                INPUT_CLASS,
                "min-h-28 resize-y",
                errors.message && "border-red-600"
              )}
            />
            {errors.message && (
              <span className="mt-1 block text-xs font-normal text-red-600">
                {errors.message}
              </span>
            )}
          </label>

          <button
            type="submit"
            className={cn(
              MODULAR_BUTTON,
              "w-full cursor-pointer bg-[#292a27] text-[0.9em]"
            )}
          >
            <Typography as="span" variant="body-xl" className="text-inherit">
              Submit Enquiry →
            </Typography>
          </button>

          {submitted && (
            <p
              role="status"
              className="mt-3 text-center text-sm font-medium text-[#2d6a4f]"
            >
              Thank you! Your enquiry has been received.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
