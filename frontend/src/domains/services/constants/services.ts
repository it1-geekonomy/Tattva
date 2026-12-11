import type { ServiceCardData } from "@/shared/components/ServiceCard/ServiceCard";
import type { ProcessStep } from "@/shared/components/ProcessSteps/ProcessSteps";

export const SERVICES_BANNER = {
  image: "/images/services/banner.png",
  content: "Services",
} as const;

export const SERVICES_INTRO = {
  heading: "From Concept to Completion, We Build",
  highlight: "Meaningful Spaces.",
  description:
    "A comprehensive range of services in design, construction and interiors, delivered with innovation, precision and a deep focus on quality.",
} as const;

export const SERVICE_CARDS_CTA = "Explore Service";

export const SERVICE_CARDS: ServiceCardData[] = [
  {
    id: 1,
    title: "Civil Construction & Execution",
    description:
      "Robust and quality-driven construction, from foundation to final handover, with complete project management.",
    href: "/services/civil-construction",
    image: {
      src: "/images/services/cards/civil-construction.png",
      alt: "High-rise building under construction with a tower crane at sunset",
    },
    icon: { src: "/images/services/cards/icons/civil-construction.png", alt: "" },
  },
  {
    id: 2,
    title: "Residential & Commercial Interiors",
    description:
      "Thoughtfully crafted interiors that combine aesthetics, comfort and functionality for homes and businesses.",
    href: "/services/interiors",
    image: {
      src: "/images/services/cards/residential-commercial-interiors.png",
      alt: "Warm living room with a cream sofa, wooden panelling and large windows",
    },
    icon: { src: "/images/services/cards/icons/residential-commercial-interiors.png", alt: "" },
  },
  {
    id: 3,
    title: "Renovation & Transformation",
    description:
      "Breathing new life into existing spaces with smart, modern and cost-effective solutions.",
    href: "/services/renovation",
    image: {
      src: "/images/services/cards/renovation-transformation.png",
      alt: "Bright room being renovated with a ladder and fresh plaster",
    },
    icon: { src: "/images/services/cards/icons/renovation-transformation.png", alt: "" },
  },
  {
    id: 4,
    title: "Turnkey Design & Build",
    description:
      "A seamless, end-to-end solution — from concept and design to construction and final delivery.",
    href: "/services/turnkey",
    image: {
      src: "/images/services/cards/turnkey-design-build.png",
      alt: "Modern two-storey villa with a landscaped garden",
    },
    icon: { src: "/images/services/cards/icons/turnkey-design-build.png", alt: "" },
  },
];

export const PROCESS_SECTION = {
  eyebrow: "Our Approach",
  heading: "A Structured Process for Seamless Delivery.",
  sketch: {
    src: "/images/services/approach-sketch.png",
    alt: "Line sketch of a modern house",
  },
} as const;

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 1,
    title: "Understand",
    description: "We start by understanding your vision, needs and goals.",
    icon: { src: "/images/services/process/understand.png", alt: "" },
  },
  {
    id: 2,
    title: "Design",
    description: "Thoughtful and functional designs tailored to your space.",
    icon: { src: "/images/services/process/design.png", alt: "" },
  },
  {
    id: 3,
    title: "Build",
    description: "Precision execution with quality and transparency.",
    icon: { src: "/images/services/process/build.png", alt: "" },
  },
  {
    id: 4,
    title: "Deliver",
    description: "A ready-to-use space, delivered on time and to your expectations.",
    icon: { src: "/images/services/process/deliver.png", alt: "" },
  },
];

export interface ServiceDetail {
  slug: string;
  title: string;
  intro: string;
  images: { src: string; alt: string }[];
  approach: { eyebrow: string; heading: string; body: string };
  included: { eyebrow: string; heading: string; body: string };
  cta: { label: string; href: string };
}

const WORK_WITH_US_CTA = { label: "Work With Us", href: "/contact-us" };

// Slugs match the "Explore Service" links on the service cards above.
export const SERVICE_DETAILS: ServiceDetail[] = [
  {
    slug: "civil-construction",
    title: "Civil Construction & Execution",
    intro:
      "Every successful project begins with thoughtful planning and reliable execution. Our civil construction service brings together structural strength, quality craftsmanship and efficient project coordination to create spaces that are safe, durable and built to last.",
    images: [
      {
        src: "/images/services/details/civil-construction-1.png",
        alt: "Multi-storey concrete building under construction",
      },
      {
        src: "/images/services/details/civil-construction-2.png",
        alt: "Engineers in safety helmets reviewing plans on site",
      },
    ],
    approach: {
      eyebrow: "Our Approach",
      heading: "From Planning to Handover, We Manage It All.",
      body: "Our Civil Construction & Execution service covers the complete building process — from site preparation and foundation to structural construction, finishes and final handover. With a focus on quality, safety and timely delivery, we work closely with you at every stage to ensure your space is built exactly as envisioned. We manage every stage of construction, from site preparation and foundations to structural work and final finishes. Our focus is on quality, safety and timely execution.",
    },
    included: {
      eyebrow: "What's Included",
      heading: "A Complete Construction Solution for Your Project.",
      body: "Our service includes site preparation, structural construction, masonry works, plumbing and electrical coordination, quality checks and project handover. Each stage is planned and executed with careful attention to detail, using proven methods and trusted materials to ensure long-term strength, safety and efficiency. From structural construction and masonry to plumbing and electrical coordination, every detail is carefully managed. We ensure lasting quality through trusted materials and precise execution.",
    },
    cta: WORK_WITH_US_CTA,
  },
  {
    slug: "interiors",
    title: "Residential & Commercial Interiors",
    intro:
      "We create thoughtfully designed interiors that balance aesthetics, comfort and functionality. Every space is tailored to reflect your vision while enhancing the way you live and work.",
    images: [
      {
        src: "/images/services/details/interiors-1.png",
        alt: "Elegant living room with a sectional sofa and carved wooden panels",
      },
      {
        src: "/images/services/details/interiors-2.png",
        alt: "Modern office reception with a curved desk and warm lighting",
      },
    ],
    approach: {
      eyebrow: "Our Approach",
      heading: "Spaces Designed Around You",
      body: "Great interiors begin with understanding the people who use them. Our design approach focuses on translating your lifestyle, preferences and functional requirements into carefully considered spaces. We pay close attention to spatial planning, natural lighting, material combinations, furniture layouts and finishing details to create a cohesive design experience. Whether it's a welcoming residential environment or a professional commercial setting, every decision is guided by the balance between visual appeal, practical use and lasting comfort.",
    },
    included: {
      eyebrow: "What's Included",
      heading: "Complete Interior Solutions for Every Space.",
      body: "Our interior solutions cover every essential aspect of creating a well-designed environment, including space planning, modular kitchens, customised wardrobes, furniture design, lighting concepts, material selection and interior finishes. We carefully coordinate these elements to ensure that the overall design remains consistent throughout the space. From initial concepts and design development to material selection and execution, our focus is on delivering interiors that reflect your vision while meeting everyday functional requirements.",
    },
    cta: WORK_WITH_US_CTA,
  },
  {
    slug: "renovation",
    title: "Renovation & Transformation",
    intro:
      "We transform existing spaces into thoughtfully designed environments that reflect modern lifestyles. Every renovation is approached with care, creativity and attention to detail.",
    images: [
      {
        src: "/images/services/details/renovation-1.png",
        alt: "Apartment mid-renovation with new walls and large windows",
      },
      {
        // TODO: replace with the renovated living-room photo from Figma when exported.
        src: "/images/services/cards/residential-commercial-interiors.png",
        alt: "Finished living room after renovation",
      },
    ],
    approach: {
      eyebrow: "Our Approach",
      heading: "Reimagining Spaces with Purpose.",
      body: "Every existing space holds the potential for something better. Our renovation and transformation solutions focus on reimagining interiors and properties to improve their appearance, functionality and overall experience. Whether you're looking to refresh a single room, modernise an older home or transform an entire property, we approach every project with careful planning and a clear understanding of your expectations. We combine thoughtful design improvements with practical execution to give existing spaces a renewed sense of purpose and character.",
    },
    included: {
      eyebrow: "What's Included",
      heading: "Thoughtful Upgrades for Every Space.",
      body: "A successful renovation begins with understanding what works, what needs improvement and what the space can become. We evaluate the existing layout, structural conditions and functional requirements before developing a suitable transformation plan. From improving spatial flow and upgrading materials to introducing contemporary design elements, every decision is made with attention to detail. Our approach focuses on making meaningful improvements while maintaining a balance between the existing character of the property, modern functionality and your desired outcome.",
    },
    cta: WORK_WITH_US_CTA,
  },
  {
    slug: "turnkey",
    title: "Turnkey Design & Build",
    intro:
      "We bring design and construction together through a seamless, end-to-end approach. From the initial concept to final handover, every stage is managed with care, precision and a commitment to quality.",
    images: [
      {
        src: "/images/services/details/turnkey-1.png",
        alt: "Architectural plans, material samples and a scale model",
      },
      {
        src: "/images/services/details/turnkey-2.png",
        alt: "Completed modern villa with stone and wood facade",
      },
    ],
    approach: {
      eyebrow: "Our Approach",
      heading: "One Vision. From Concept to Completion.",
      body: "We believe that a seamless project experience begins with a clear vision and a well-coordinated process. Our approach starts by understanding your requirements, project scope and design expectations before developing a considered plan for execution. Design development, material selection, budgeting, scheduling and construction requirements are brought together to maintain continuity throughout the project. By coordinating the different stages, we aim to make the journey more organised, transparent and aligned with your expectations, while maintaining attention to quality at every step.",
    },
    included: {
      eyebrow: "What's Included",
      heading: "Complete Solutions, Managed from Start to Finish.",
      body: "Our turnkey solutions bring together the essential elements of project development, including concept planning, architectural and interior design, space planning, budgeting, material sourcing, construction coordination, interior execution and final finishing. Each stage is approached as part of a connected process, allowing design intent and execution requirements to remain aligned. From coordinating materials and managing project activities to reviewing finishing details and preparing for handover, our focus is on delivering a complete, well-considered space with consistency and care.",
    },
    cta: WORK_WITH_US_CTA,
  },
];

export const getServiceDetail = (slug: string) =>
  SERVICE_DETAILS.find((service) => service.slug === slug);
