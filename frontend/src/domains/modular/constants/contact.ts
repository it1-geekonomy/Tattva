export const CONTACT_HERO = {
  eyebrow: "Contact Us",
  heading: "Let's Start a Conversation.",
  description:
    "Have a project in mind? Connect with our team and let's explore the possibilities for your home.",
  image: {
    src: "/images/modular/contact-us/hero.png",
    alt: "Living and dining room with soft daylight through sheer curtains",
  },
} as const;

export const CONTACT_INFO = {
  eyebrow: "Contact Information",
  heading: "Reach our Bengaluru team",
  items: [
    { label: "Phone", lines: ["+91-80-4660-7760"], href: "tel:+918046607760" },
    { label: "Email", lines: ["info@tattvalifespaces.com"], href: "mailto:info@tattvalifespaces.com" },
    {
      label: "Office Address",
      lines: [
        "Tattva Lifespaces",
        "GF, 287/C, 10th Main, Jayanagar 5th Block, Bengaluru, Karnataka – 560041, India.",
      ],
    },
    // TODO: replace with real business hours once confirmed.
    { label: "Business Hours", lines: ["[Business hours to be confirmed]"] },
  ],
  map: {
    eyebrow: "Map & Directions",
    title: "Jayanagar 5th Block",
    subtitle: "Bengaluru, Karnataka",
    cta: {
      label: "Open in Google Maps",
      href: "https://www.google.com/maps/search/?api=1&query=Tattva%20Lifespaces%2C%20GF%2C%20287%2FC%2C%2010th%20Main%2C%20Jayanagar%205th%20Block%2C%20Bengaluru%2C%20Karnataka%20560041%2C%20India",
    },
  },
} as const;

export const ENQUIRY_FORM = {
  eyebrow: "Project Enquiry",
  heading: "Tell us about your space",
  fields: {
    name: { label: "Full Name", placeholder: "Your name" },
    email: { label: "Email Address", placeholder: "you@example.com" },
    phone: { label: "Phone Number", placeholder: "Your phone number" },
    subject: { label: "Subject", placeholder: "What is your enquiry about?" },
    projectType: { label: "Project Type", placeholder: "Select a project type" },
    message: { label: "Message", placeholder: "Tell us about your space and what you have in mind." },
  },
  // Project types follow the modular service categories in Figma.
  projectTypes: [
    "Modular Kitchens",
    "Wardrobes",
    "Living & Entertainment",
    "Dining & Display",
    "Storage Solutions",
    "Custom Interiors",
  ],
  errors: {
    nameRequired: "Please enter your name.",
    emailRequired: "Please enter your email address.",
    emailInvalid: "Please enter a valid email address, e.g. you@example.com.",
    phoneInvalid: "Please enter a 10-digit phone number.",
    messageRequired: "Please tell us a little about your space.",
  },
  submitLabel: "Submit",
  successMessage: "Thank you! Our team will get back to you shortly.",
} as const;

export const CONTACT_FAQ = {
  eyebrow: "Good to Know",
  heading: "Frequently Asked Questions",
  description: "A few things to know before starting your enquiry.",
  /** First question is open on load, as in Figma. */
  defaultOpenId: "first-enquiry",
  // TODO: answers 2–4 are placeholders; Figma only shows the first answer.
  items: [
    {
      id: "first-enquiry",
      question: "What should I share in my first enquiry?",
      answer:
        "Tell us your location, which rooms you want to work on and your expected timeline. Floor plans or a few photos are helpful if you already have them.",
    },
    {
      id: "single-room",
      question: "Can I enquire about a single room?",
      answer:
        "Yes. Whether it's one kitchen, a wardrobe or a complete home, we're happy to discuss projects of any size.",
    },
    {
      id: "estimate",
      question: "What goes into a modular interiors estimate?",
      answer:
        "Your estimate reflects the rooms and units you choose, their sizes, and the materials, finishes and hardware selected for each.",
    },
    {
      id: "plan-visit",
      question: "How can I plan a visit?",
      answer:
        "Share your preferred date and time through the enquiry form or call us, and our team will confirm a visit that suits you.",
    },
  ],
};
