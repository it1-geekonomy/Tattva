export const CONTACT = {
  eyebrow: "LET’S START A CONVERSATION",
  heading: "GET IN TOUCH",
  description:
    "Have a space in mind? Tell us a little about your vision. We’re here to help bring it to life.",
  formHeading: "Tell us about your space",
  infoHeading: "Let’s talk about your project",
  email: "info@tattvalifespaces.com",
  phone: "+91-80-4660-7760",
  studio: "Tattva Lifespaces",
  address: "GF, 287/C, 10th Main, Jayanagar 5th Block, Bengaluru, Karnataka – 560041, India.",
  helpHeading: "Need help?",
  helpText:
    "Our design process begins with an in-depth conversation about your vision, lifestyle and functional needs. Let’s explore the possibilities for your space, together.",
  tagline: "Thoughtful spaces. Meaningful conversations.",
};

export const FIELDS = [
  { name: "firstName", label: "First name", placeholder: "Your first name", type: "text", autoComplete: "given-name", required: true, wide: false, maxLength: 50 },
  { name: "lastName", label: "Last name", placeholder: "Your last name", type: "text", autoComplete: "family-name", required: true, wide: false, maxLength: 50 },
  { name: "email", label: "Email address", placeholder: "you@example.com", type: "email", autoComplete: "email", required: true, wide: true, maxLength: 100 },
  { name: "subject", label: "Subject", placeholder: "What would you like to discuss?", type: "text", autoComplete: "off", required: false, wide: true, maxLength: 120 },
  { name: "message", label: "Your message", placeholder: "Tell us about your space, location and what you have in mind.", type: "textarea", autoComplete: "off", required: true, wide: true, maxLength: 1000 },
] as const;

export type FieldName = (typeof FIELDS)[number]["name"];
export type Errors = Partial<Record<FieldName, string>>;

export const NAME_PATTERN = /^\p{L}[\p{L}\p{M} .'’-]*$/u;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_MESSAGE_LENGTH = 10;

export const REQUIRED_MESSAGES: Record<FieldName, string> = {
  firstName: "Please enter your first name.",
  lastName: "Please enter your last name.",
  email: "Please enter your email address.",
  subject: "",
  message: "Please enter your message.",
};

export const ERROR_MESSAGES = {
  name: "Use letters, spaces, hyphens or apostrophes only.",
  email: "Please enter a valid email address.",
  message: `Your message should be at least ${MIN_MESSAGE_LENGTH} characters.`,
};

export const INPUT_CLASS =
  "typo-body-lg w-full border bg-[#FFFFFF] px-[clamp(12px,1vw,20px)] py-[clamp(10px,1vw,18px)] font-manrope font-light text-[#77776F] placeholder:text-[#77776F] focus:border-[#910F33] focus:outline-none";

export const FORM_NOTES = [
  "* Required fields. By submitting, you agree to be contacted about your enquiry.",
  "Your information will only be used to respond to this enquiry.",
];