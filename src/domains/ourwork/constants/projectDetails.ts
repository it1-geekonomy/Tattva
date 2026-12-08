export type ProjectDetail = {
  headingStart: string;
  headingAccent: string;
  intro: string;
  service: string;
  paragraphs: string[];
  heroImages: string[];
  gallery: string[];
};

const DEFAULT_DETAIL: ProjectDetail = {
  headingStart: "Spaces That Inspire. Designed to",
  headingAccent: "Belong.",
  intro: "Explore thoughtfully designed spaces where style meets functionality.",
  service: "Interior Design",
  paragraphs: [
    "This Bengaluru residence is thoughtfully designed to bring together comfort, functionality and timeless aesthetics. Every space balances visual appeal with everyday practicality, creating an inviting atmosphere for modern living.",
    "The living area features warm wooden accents, elegant furnishings and a soft neutral palette. Subtle textures, natural light and carefully selected details add character while keeping a sense of openness and harmony.",
    "The dining space continues the same design language, combining warm finishes, comfortable seating and understated elegance. Thoughtful lighting creates a welcoming setting for everyday meals and gatherings.",
    "From the selection of materials to the arrangement of each element, the design focuses on creating a cohesive living experience. The result is a comfortable, functional and beautifully connected space.",
    "Every element within the home has been chosen to complement the overall design, from the furniture and lighting to the textures and finishes.",
    "The interiors balance contemporary design and understated elegance. Warm wooden elements, soft neutral tones and carefully placed lighting create a natural flow between the living and dining spaces.",
    "More than just a beautiful interior, this home is designed around the way people live. Every space serves a purpose and every detail adds value.",
  ],
  heroImages: ["/ourwork/main1.png", "/ourwork/main2.png"],
  gallery: Array.from({ length: 6 }, (_, i) => `/ourwork/gallery${i + 1}.png`),
};

// Add per-project changes here, e.g. { service: "Turnkey Interiors" }
const OVERRIDES: Record<string, Partial<ProjectDetail>> = {
  "the-urban-workspace": {},
  "the-garden-residence": {},
  "the-meridian-business-centre": {},
  "the-courtyard-home": {},
  "the-heritage-lounge": {},
  "the-skyline-office": {},
  "the-maple-apartment": {},
  "the-central-hub": {},
  "the-willow-villa": {},
};

export const getProjectDetail = (slug: string): ProjectDetail => ({
  ...DEFAULT_DETAIL,
  ...OVERRIDES[slug],
});