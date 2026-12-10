/* ---------------------------------- Types --------------------------------- */

export type FieldName =
  | "fullName"
  | "phone"
  | "email"
  | "projectLocation"
  | "propertyType"
  | "budget"
  | "areas"
  | "timeline";

export interface TextFieldConfig {
  name: FieldName;
  label: string;
  type: "text" | "tel" | "email";
  autoComplete: string;
}

/* ---------------------------------- Intro --------------------------------- */

export const ESTIMATE_INTRO = {
  label: "Made around you",
  heading: ["Your ideas.", "Our starting point."],
  description:
    "Whether it's a kitchen refresh or a complete home, tell us what you have in mind. We'll explore your layout, your everyday needs and the details that make a space yours.",
  points: [
    {
      title: "A personalised approach",
      description: "Design shaped around your home and lifestyle.",
    },
    {
      title: "A considered scope",
      description: "Clarity on materials, finishes and what you need.",
    },
    {
      title: "Room for your ideas",
      description: "Flexible solutions for the way you want to live.",
    },
  ],
  image: {
    src: "/getfreeestimate/estimateform.png",
    alt: "Interior material samples and floor plans laid out on a table",
  },
} as const;

/* ---------------------------------- Form ---------------------------------- */

export const ESTIMATE_FORM_COPY = {
  label: "Your home, your vision",
  heading: "Tell us about your space.",
  description: "A thoughtful space begins with a conversation.",
  submitLabel: "Request free estimate",
  disclaimer:
    "By submitting, you agree that Tattva Modular may contact you about your enquiry.",
} as const;

export const FORM_MESSAGES = {
  success:
    "Thank you! Your request has been received. Our team will get in touch with you shortly.",
  failure: "Something went wrong while sending your request. Please try again.",
  invalidEmail: "Please enter a valid email address.",
  invalidPhone: "Please enter a valid phone number.",
  selectProperty: "Please select a property type.",
  selectArea: "Please select at least one area.",
  selectTimeline: "Please select a preferred timeline.",
} as const;

export const TEXT_FIELDS: readonly TextFieldConfig[] = [
  { name: "fullName", label: "Full Name", type: "text", autoComplete: "name" },
  { name: "phone", label: "Phone Number", type: "tel", autoComplete: "tel" },
  { name: "email", label: "Email Address", type: "email", autoComplete: "email" },
  {
    name: "projectLocation",
    label: "Project Location",
    type: "text",
    autoComplete: "address-level2",
  },
];

export const BUDGET_FIELD: TextFieldConfig = {
  name: "budget",
  label: "Approximate Budget",
  type: "text",
  autoComplete: "off",
};

export const PROPERTY_TYPES = [
  "Commercial Space",
  "Villa",
  "Independent House",
  "Apartment",
  "Other",
] as const;

export const AREAS = ["Kitchen", "Living Room", "Bedroom", "Dining", "Entire Home"] as const;

export const TIMELINES = [
  "More than 12 Months",
  "6–12 Months",
  "3–6 Months",
  "Within 1–3 Months",
  "Immediately",
] as const;