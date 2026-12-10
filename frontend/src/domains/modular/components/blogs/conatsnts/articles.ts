export const CATEGORIES = [
  "Interior Design",
  "Modular Kitchen",
  "Living Spaces",
  "Materials & Finishes",
  "Home Improvement",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Article {
  slug: string;
  title: string;
  description: string;
  category: Category;
  date: { iso: string; display: string };
  image: { src: string; alt: string };
}

type ArticleContent = Omit<Article, "slug">;

const CONTENT: [ArticleContent, ...ArticleContent[]] = [
  {
    title: "Designing the Perfect Modular Kitchen for Your Home",
    description: "Plan a kitchen around how you cook, store, clean and gather, from the first measurement to the finishing touches.",
    category: "Modular Kitchen",
    date: { iso: "2026-11-18", display: "18 November 2026" },
    image: { src: "/blogs/Mblog1.png", alt: "U-shaped modular kitchen with white and grey cabinets" },
  },
  {
    title: "Modern Living Room Ideas for Indian Homes",
    description: "Make room for family, guests and everyday rituals with a practical layout and a softer material palette.",
    category: "Living Spaces",
    date: { iso: "2026-11-12", display: "12 November 2026" },
    image: { src: "/blogs/Mblog2.png", alt: "Living room with a wooden TV unit and neutral sofa" },
  },
  {
    title: "Smart Storage Solutions for Compact Apartments",
    description: "Free up floor space with full-height cabinetry, built-in seating and storage that earns its place.",
    category: "Home Improvement",
    date: { iso: "2026-11-06", display: "6 November 2026" },
    image: { src: "/blogs/Mblog3.png", alt: "Tall white storage cabinet against a warm wall" },
  },
  {
    title: "Choosing the Right Wardrobe for Your Bedroom",
    description: "Find the right balance of hanging space, drawers and shelves before choosing a wardrobe finish.",
    category: "Interior Design",
    date: { iso: "2026-10-29", display: "29 October 2026" },
    image: { src: "/blogs/Mblog4.png", alt: "White walk-in wardrobe with open shelves" },
  },
  {
    title: "Understanding Materials and Finishes for Home Interiors",
    description: "Compare laminates, veneers and solid surfaces for the way each room is used and maintained.",
    category: "Materials & Finishes",
    date: { iso: "2026-10-22", display: "22 October 2026" },
    image: { src: "/blogs/Mblog5.png", alt: "Open-plan kitchen and living area with white finishes" },
  },
  {
    title: "Creating Functional and Beautiful Dining Spaces",
    description: "Set up a dining area that works for weekday meals as well as family gatherings.",
    category: "Living Spaces",
    date: { iso: "2026-10-14", display: "14 October 2026" },
    image: { src: "/blogs/Mblog6.png", alt: "Dining table with chairs beside a wooden crockery unit" },
  },
];

const slugify = (title: string) =>
  title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const withSlug = (article: ArticleContent): Article => ({ ...article, slug: slugify(article.title) });

const [first, ...rest] = CONTENT;

export const ARTICLES: readonly [Article, ...Article[]] = [withSlug(first), ...rest.map(withSlug)];