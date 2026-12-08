export const solutions = [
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

export const steps = [
  [
    "Consultation",
    "Understand your requirements, preferences and available space.",
  ],
  [
    "Design & Planning",
    "Develop a functional design tailored to your lifestyle.",
  ],
  [
    "Material Selection",
    "Explore suitable materials, finishes and configurations.",
  ],
  ["Manufacturing", "Move forward with precise production and coordination."],
  [
    "Installation",
    "Complete the project with careful execution and quality checks.",
  ],
];

export const services = [
  ["Residential Interiors", "Homes designed around you", "service-residential"],
  [
    "Commercial Interiors",
    "Spaces that work beautifully",
    "service-commercial",
  ],
  ["Modular Kitchens", "Made for everyday moments", "service-kitchens"],
  ["Home Renovation", "A fresh perspective on your home", "service-renovation"],
  ["Living & Dining", "Room to gather, space to unwind", "service-living"],
  ["Bedroom Interiors", "Your own quiet retreat", "service-bedroom"],
];

export const projects = [
  ["Olive Grove Residence", "Modular Kitchen", "work-olive"],
  ["Linen House", "Wardrobe", "work-linen"],
  ["Atelier Apartment", "Storage Solutions", "work-atelier"],
  ["Serene Living", "Custom Interiors", "work-serene"],
  ["Marble & Oak", "Modular Kitchen", "work-marble"],
  ["The Glass Closet", "Wardrobe", "work-glass"],
];

export const guides = [
  [
    "Modular Kitchen Planning: A Complete Guide",
    "Kitchen Design",
    "6",
    "guide-kitchen",
  ],
  ["Smart Storage Ideas for Modern Homes", "Storage", "5", "guide-storage"],
  [
    "Choosing the Right Materials for Your Modular Interiors",
    "Materials",
    "7",
    "guide-materials",
  ],
];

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
    features: [...essentials, "Additional Storage", "And more"],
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
