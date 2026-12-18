export type Solution = {
  name: string;
  photo: "solution-kitchen" | "solution-wardrobe" | "solution-storage" | "solution-custom";
  copy: string;
};

export const solutions: Solution[] = [
  {
    name: "Modular Kitchens",
    photo: "solution-kitchen",
    copy: "Efficient, elegant and thoughtfully designed for everyday living.",
  },
  {
    name: "Wardrobes",
    photo: "solution-wardrobe",
    copy: "Smart storage solutions with a refined, modern finish.",
  },
  {
    name: "Storage Solutions",
    photo: "solution-storage",
    copy: "Make the most of every inch with intelligent storage planning.",
  },
  {
    name: "Custom Interiors",
    photo: "solution-custom",
    copy: "Functional modular solutions designed around your lifestyle.",
  },
];

export type ProcessStep = {
  id: "consultation" | "design" | "materials" | "manufacturing" | "installation";
  title: string;
  description: string;
};

export const steps: ProcessStep[] = [
  {
    id: "consultation",
    title: "Consultation",
    description: "Understand your requirements, preferences and available space.",
  },
  {
    id: "design",
    title: "Design & Planning",
    description: "Develop a functional design tailored to your lifestyle.",
  },
  {
    id: "materials",
    title: "Material Selection",
    description: "Explore suitable materials, finishes and configurations.",
  },
  {
    id: "manufacturing",
    title: "Manufacturing",
    description: "Move forward with precise production and coordination.",
  },
  {
    id: "installation",
    title: "Installation",
    description: "Complete the project with careful execution and quality checks.",
  },
];

export const services = [
  {
    name: "Modular Kitchens",
    href: "/services/modular-kitchen",
    copy: "Designed around the way you cook, gather and live.",
    asset: "service-modular-kitchens.jpg",
    alt: "Modular kitchen with grey cabinets and patterned backsplash",
  },
  {
    name: "Wardrobes",
    href: "/services/wardrobes",
    copy: "Smart internal layouts. A refined, seamless finish.",
    asset: "service-wardrobes.jpg",
    alt: "White walk-in wardrobe with fitted shelves and drawers",
  },
  {
    name: "Living & Entertainment",
    href: "/services/living-and-entertainment",
    copy: "Media walls and display units made for everyday living.",
    asset: "service-living-tv.jpg",
    alt: "Living room with a wooden media wall and illuminated display shelves",
  },
  {
    name: "Dining & Display",
    href: "/services/dining-and-display",
    copy: "Thoughtful crockery storage and beautifully lit displays.",
    asset: "service-crockery-dining.jpg",
    alt: "Dining room with a wooden table and illuminated crockery cabinets",
  },
  {
    name: "Storage Solutions",
    href: "/services/storage-solutions",
    copy: "Make the most of every corner, without the clutter.",
    asset: "service-storage-solutions.jpg",
    alt: "Built-in storage cabinet beside a home shrine and bookshelf",
  },
  {
    name: "Custom Interiors",
    href: "/services/custom-interiors",
    copy: "One considered vision, from one room to the next.",
    asset: "service-full-home.jpg",
    alt: "Coordinated modern kitchen and living space with custom cabinetry",
  },
] as const;

export const projects = [
  {
    name: "Olive Grove Residence",
    category: "Modular Kitchen",
    asset: "work-olive",
  },
  {
    name: "Linen House",
    category: "Wardrobe",
    asset: "work-linen",
  },
  {
    name: "Atelier Apartment",
    category: "Storage Solutions",
    asset: "work-atelier",
  },
  {
    name: "Serene Living",
    category: "Custom Interiors",
    asset: "work-serene",
  },
  {
    name: "Marble & Oak",
    category: "Modular Kitchen",
    asset: "work-marble",
  },
  {
    name: "The Glass Closet",
    category: "Wardrobe",
    asset: "work-glass",
  },
] as const;

export const guides = [
  {
    title: "Designing the Perfect Modular Kitchen for Your Home",
    category: "Kitchen Design",
    readMinutes: "6",
    asset: "guide-kitchen.png",
  },
  {
    title: "Smart Storage Ideas for Modern Homes",
    category: "Storage",
    readMinutes: "5",
    asset: "guide-storage.jpg",
  },
  {
    title: "Choosing the Right Materials for Your Modular Interiors",
    category: "Materials",
    readMinutes: "7",
    asset: "guide-materials.webp",
  },
] as const;

export type Package = {
  name: string;
  bedrooms: number;
  price: string;
  heading: string;
  features: string[];
  featured?: boolean;
};

const essentials = [
  "Modular Kitchen",
  "Bedroom Wardrobes",
  "Living & Dining",
  "Essential Storage",
];

export const packages: Package[] = [
  {
    name: "Essential",
    bedrooms: 2,
    price: "3.85",
    heading: "Package Highlights",
    features: [...essentials, "TV & Entertainment Unit", "And more"],
  },
  {
    name: "Signature",
    bedrooms: 3,
    price: "5.85",
    heading: "Package Highlights",
    features: [
      ...essentials,
      "Additional Storage",
      "And more",
      ...essentials,
      "Additional Storage",
      "And more",
    ],
    featured: true,
  },
  {
    name: "Bespoke",
    bedrooms: 4,
    price: "7.85",
    heading: "KITCHEN",
    features: [
      "Modular kitchen with selected finish options",
      "Base and wall storage units",
      "Tandem drawers and pull-out storage",
      "Pantry storage solutions",
      "And More",
    ],
  },
];
