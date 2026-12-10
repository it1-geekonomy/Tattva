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
  "mt-[0.6em] block w-full border border-[#d8d1c6] bg-transparent px-[1em] py-[0.9em] font-normal";

const LABEL_CLASS = "mb-[1.4em] block min-w-0 flex-1 text-[0.85em] font-semibold";

export default function ModularEstimateForm() {
  const enquiryUrl = process.env.MODULAR_ENQUIRY_URL;

  return (
    <section
      className="bg-[#67182e] py-14 text-white md:pt-[4vw] md:pb-[5vw]"
      id="estimate"
    >
      <div
        className={cn(
          MODULAR_WRAP,
          "grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_1.12fr] md:gap-[8vw]"
        )}
      >
        <div>
          <Typography
            as="span"
            variant="label-12"
            className="mb-[1.2em] block text-[#B5A99A] uppercase"
          >
            Get Started
          </Typography>
          <Typography
            as="h2"
            variant="heading-44"
            className="text-inherit"
          >
            Get Your Free Estimate
          </Typography>
          <Typography
            as="p"
            variant="body-16"
            className="my-[2em] w-[min(100%,28.5rem)] text-[#dfc6ce]"
          >
            Tell us about your space and requirements. Our team will help you
            explore the right modular solution.
          </Typography>
          <div className="relative my-[2em] aspect-[456/322] w-[min(100%,28.5rem)] overflow-hidden">
            <Image
              src="/images/modular/estimate.webp"
              fill
              sizes="(max-width: 48rem) 90vw, 28.5rem"
              alt="A contemporary entrance with a burgundy feature wall"
              className="object-cover"
            />
          </div>
          <ul>
            {ESTIMATE_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="mt-[1em] flex items-center gap-[1em] text-[#dfc6ce]"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="size-[1.2em] flex-none text-[#B5A99A]"
                />
                <Typography
                  as="span"
                  variant="body-15"
                  className="text-inherit"
                >
                  {item}
                </Typography>
              </li>
            ))}
          </ul>
        </div>

        <form
          aria-label="Free estimate"
          action={enquiryUrl || undefined}
          method="post"
          className="bg-[#fcfaf7] p-6 text-[#292a27] md:p-[2.1vw]"
        >
          <label className={LABEL_CLASS}>
            Full Name <span className="text-red-600">*</span>{" "}
            <input
              name="name"
              autoComplete="name"
              placeholder="Your name"
              required
              className={INPUT_CLASS}
            />
          </label>
          <div className="block md:flex md:gap-[1.2rem]">
            <label className={LABEL_CLASS}>
              Phone Number <span className="text-red-600">*</span>{" "}
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+91 00000 00000"
                required
                className={INPUT_CLASS}
              />
            </label>
            <label className={LABEL_CLASS}>
              Email Address <span className="text-red-600">*</span>{" "}
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className={INPUT_CLASS}
              />
            </label>
          </div>
          <label className={LABEL_CLASS}>
            Project Type <span className="text-red-600">*</span>
            <select
              name="projectType"
              defaultValue=""
              required
              className={INPUT_CLASS}
            >
              <option value="" disabled>
                Select a project type
              </option>
              {solutions.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className={LABEL_CLASS}>
            Message / Project Requirements{" "}
            <span className="text-red-600">*</span>{" "}
            <textarea
              name="message"
              placeholder="Tell us about your space, timeline and what you’re looking for…"
              required
              className={cn(INPUT_CLASS, "min-h-[6.6rem] resize-y")}
            />
          </label>
          <button
            type="submit"
            className={cn(
              MODULAR_BUTTON,
              "w-full bg-[#292a27] text-[0.9em] disabled:cursor-not-allowed"
            )}
            disabled={!enquiryUrl}
            title={
              enquiryUrl
                ? undefined
                : "Enquiry submission is currently unavailable"
            }
          >
            <Typography as="span" variant="body-xl" className="text-inherit">
              Submit Enquiry →
            </Typography>
          </button>
        </form>
      </div>
    </section>
  );
}
