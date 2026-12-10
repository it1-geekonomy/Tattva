import Image from "next/image";
import { CircleCheck } from "lucide-react";
import Typography from "@/lib/Typography";
import { solutions } from "../constants/home";
import s from "../modular.module.css";

const ESTIMATE_HIGHLIGHTS = [
  "No obligation, no pressure — just a tailored consultation.",
  "Get guidance on materials, layout and approximate scope.",
  "Backed by Tattva Lifespaces — end-to-end execution, one team.",
] as const;

export default function ModularEstimateForm() {
  const enquiryUrl = process.env.MODULAR_ENQUIRY_URL;

  return (
    <section className={`${s.page} ${s.estimate}`} id="estimate">
      <div className={s.wrap}>
        <div>
          <Typography
            as="span"
            variant="tattva-label"
            className="block uppercase text-inherit"
          >
            Get Started
          </Typography>
          <Typography
            as="h2"
            variant="tattva-display-mobile"
            className="text-inherit"
          >
            Get Your Free Estimate
          </Typography>
          <Typography as="p" variant="tattva-body-small" className="text-inherit">
            Tell us about your space and requirements. Our team will help you
            explore the right modular solution.
          </Typography>
          <Image
            src="/images/modular/estimate.webp"
            width={456}
            height={322}
            alt="A contemporary entrance with a burgundy feature wall"
          />
          <ul>
            {ESTIMATE_HIGHLIGHTS.map((item) => (
              <li key={item}>
                <CircleCheck aria-hidden="true" />
                <Typography
                  as="span"
                  variant="tattva-editorial-inclusion-15"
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
        >
          <label>
            Full Name <span className="text-red-600">*</span>{" "}
            <input
              name="name"
              autoComplete="name"
              placeholder="Your name"
              required
            />
          </label>
          <div>
            <label>
              Phone Number <span className="text-red-600">*</span>{" "}
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+91 00000 00000"
                required
              />
            </label>
            <label>
              Email Address <span className="text-red-600">*</span>{" "}
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
          </div>
          <label>
            Project Type <span className="text-red-600">*</span>{" "}
            <select name="projectType" defaultValue="" required>
              <option value="" disabled>
                Select a project type
              </option>
              {solutions.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            Message / Project Requirements{" "}
            <span className="text-red-600">*</span>{" "}
            <textarea
              name="message"
              placeholder="Tell us about your space, timeline and what you’re looking for…"
              required
            />
          </label>
          <button
            type="submit"
            className={s.button}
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
