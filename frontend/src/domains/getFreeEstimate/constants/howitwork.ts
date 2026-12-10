export interface HowItWorksStep {
  title: string;
  description: string;
  icon: { src: string; alt: string };
}

export const HOW_IT_WORKS = {
  heading: "How it Works?",
  description:
    "A simple and hassle-free process to get your interior estimate.",
  steps: [
    {
      title: "Share Your Details",
      description: "Tell us about your space and requirements.",
      icon: { src: "/getfreeestimate/ico1.png", alt: "" },
    },
    {
      title: "Get a Consultation",
      description:
        "Our expert will understand your needs and suggest suitable options.",
      icon: { src: "/getfreeestimate/ico2.png", alt: "" },
    },
    {
      title: "Receive Estimate",
      description: "Get a detailed and transparent cost estimate.",
      icon: { src: "/getfreeestimate/ico3.png", alt: "" },
    },
    {
      title: "Plan & Design",
      description:
        "Move forward with design and execution at your convenience.",
      icon: { src: "/getfreeestimate/ico4.png", alt: "" },
    },
  ],
} as const satisfies {
  heading: string;
  description: string;
  steps: readonly HowItWorksStep[];
};