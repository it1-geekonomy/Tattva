import type { InfoStat } from "@/shared/components/InfoStatList/InfoStatList";

export const FEATURED_PROJECTS_BANNER = {
  image: "/images/featured-projects/banner.png",
  content: "Featured Projects",
} as const;

export const FEATURED_PROJECTS_INTRO = {
  heading: "Spaces We’ve Brought to Life.",
  description:
    "We bring design and construction together through a seamless, end-to-end approach. From the initial concept to final handover, every stage is managed with care, precision and a commitment to quality.",
} as const;

export const FEATURED_PROJECTS_VIEW_ALL = { label: "View All" } as const;

/** Cards shown before "View All" is clicked. */
export const FEATURED_PROJECTS_INITIAL_COUNT = 6;
/** Cards added each time the visitor scrolls near the end of the list. */
export const FEATURED_PROJECTS_BATCH_SIZE = 4;

export interface ProjectDetail {
  overviewHeading: string;
  overview: string;
  stats: InfoStat[];
  mainImage: { src: string; alt: string };
  gallery: { src: string; alt: string }[];
  philosophy: { eyebrow: string; heading: string; body: string[] };
}

export interface FeaturedProject {
  slug: string;
  title: string;
  location: string;
  image: { src: string; alt: string };
  /** Only projects with a detail page get a link. */
  detail?: ProjectDetail;
}

// TODO: cards 2–6 repeat Figma's placeholder names and have no detail page yet.
const FEATURED_PROJECTS_BASE: FeaturedProject[] = [
  {
    slug: "maple-residence",
    title: "The Maple Residence",
    location: "Bengaluru, Karnataka",
    image: {
      src: "/images/featured-projects/cards/maple-residence.png",
      alt: "Warm living room with a cream sectional sofa and a framed artwork",
    },
    detail: {
      overviewHeading: "Project Overview",
      overview:
        "A contemporary residence in Bengaluru designed for a modern family, the Maple Residence blends warmth, functionality and timeless design. The home brings together natural materials, thoughtful planning and a calm, livable aesthetic.",
      stats: [
        { label: "Project Type", value: "Residential", icon: { src: "/images/featured-projects/stats/project-type.png", alt: "" } },
        { label: "Built-up Area", value: "3,200 sq. ft.", icon: { src: "/images/featured-projects/stats/built-up-area.png", alt: "" } },
        { label: "Year", value: "2024", icon: { src: "/images/featured-projects/stats/year.png", alt: "" } },
        { label: "Scope", value: "Design & Build", icon: { src: "/images/featured-projects/stats/scope.png", alt: "" } },
      ],
      mainImage: {
        src: "/images/featured-projects/maple-residence/living.png",
        alt: "Living room with a sectional sofa, wooden panelling and garden views",
      },
      gallery: [
        { src: "/images/featured-projects/maple-residence/dining.png", alt: "Dining area with cream chairs and a wooden table" },
        { src: "/images/featured-projects/maple-residence/bathroom.png", alt: "Marble bathroom with a wooden vanity" },
        { src: "/images/featured-projects/maple-residence/kitchen.png", alt: "Kitchen with a marble island and bar stools" },
        { src: "/images/featured-projects/maple-residence/bedroom.png", alt: "Bedroom with a padded headboard and soft lighting" },
      ],
      philosophy: {
        eyebrow: "Design Philosophy",
        heading: "Thoughtfully Designed. Beautifully Delivered.",
        body: [
          "The Maple Residence is envisioned as a home where contemporary aesthetics meet everyday comfort. Every space has been thoughtfully planned to reflect the family's lifestyle, creating an environment that feels warm, welcoming and effortlessly functional.",
          "Natural materials, warm wooden finishes and carefully selected textures establish a sense of understated elegance throughout the home. Large windows invite natural daylight into the interiors, while the thoughtful use of lighting and earthy tones creates a calm and inviting atmosphere.",
          "The living and dining areas are designed to encourage connection and interaction, balancing open layouts with comfortable, well-defined spaces. Carefully selected furniture, subtle decorative elements and considered material combinations bring character to every corner without compromising functionality.",
          "From the overall spatial arrangement to the smallest finishing details, every element contributes to a cohesive design experience. The result is a home that goes beyond visual appeal — a thoughtfully crafted living environment where comfort, practicality and timeless design come together.",
        ],
      },
    },
  },
  {
    slug: "vertex-tech-office",
    title: "Vertex Tech Office",
    // TEST ONLY: long location to check the card text – revert to "Bengaluru, Karnataka".
    location: "Whitefield Main Road, Bengaluru, Karnataka, India",
    image: {
      src: "/images/featured-projects/cards/vertex-tech-office.png",
      alt: "Open-plan office with glass meeting rooms and warm lighting",
    },
  },
  {
    slug: "maple-residence-exterior",
    title: "The Maple Residence",
    location: "Bengaluru, Karnataka",
    image: {
      src: "/images/featured-projects/cards/maple-residence-exterior.png",
      alt: "Modern villa exterior with stone cladding and palm trees at sunset",
    },
  },
  {
    slug: "vertex-tech-office-workspace",
    title: "Vertex Tech Office",
    location: "Bengaluru, Karnataka",
    image: {
      src: "/images/featured-projects/cards/vertex-tech-office-2.png",
      alt: "Office corridor with glass partitions and a meeting room",
    },
  },
  {
    slug: "vertex-tech-office-dining",
    title: "Vertex Tech Office",
    location: "Bengaluru, Karnataka",
    image: {
      src: "/images/featured-projects/cards/vertex-tech-office-3.png",
      alt: "Dining area with pendant lights and a carved wooden screen",
    },
  },
  {
    slug: "grove-villa",
    title: "The Grove Villa",
    location: "Bengaluru, Karnataka",
    image: {
      src: "/images/featured-projects/cards/grove-villa.png",
      alt: "Contemporary villa with stone and wooden facade",
    },
  },
];

// TODO: TEST DATA ONLY — remove before launch. Extra cards (reusing the
// existing photos) so the "View All" scroll loading can be tested.
const TEST_PROJECT_NAMES = [
  ["cedar-heights", "Cedar Heights Apartment", "Mysuru, Karnataka"],
  ["oakwood-studio", "Oakwood Design Studio", "Bengaluru, Karnataka"],
  ["lotus-villa", "The Lotus Villa", "Chennai, Tamil Nadu"],
  ["skyline-workspace", "Skyline Workspace", "Hyderabad, Telangana"],
  ["banyan-residence", "The Banyan Residence", "Kochi, Kerala"],
  ["harbour-cafe", "Harbour Café", "Mangaluru, Karnataka"],
  ["teak-house", "The Teak House", "Pune, Maharashtra"],
  ["summit-office", "Summit Corporate Office", "Bengaluru, Karnataka"],
] as const;

const TEST_PROJECTS: FeaturedProject[] = TEST_PROJECT_NAMES.map(([slug, title, location], index) => {
  const source = FEATURED_PROJECTS_BASE[index % FEATURED_PROJECTS_BASE.length];
  return { slug, title, location, image: source.image };
});

export const FEATURED_PROJECTS: FeaturedProject[] = [...FEATURED_PROJECTS_BASE, ...TEST_PROJECTS];

export const PROJECT_CTA_BANNER = {
  heading: "Have a Space in Mind?",
  description:
    "Every great space begins with an idea. Let’s discuss your vision and explore how we can bring it to life.",
  // TODO: add an href once the destination is decided.
  cta: { label: "Start Your Project" },
};

export const getFeaturedProject = (slug: string) =>
  FEATURED_PROJECTS.find((project) => project.slug === slug && project.detail);
