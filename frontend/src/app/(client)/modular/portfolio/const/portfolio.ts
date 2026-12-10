import type { BannerProps } from "@/shared/components/modularbanner";
import type { ProjectDetailsSplitProps } from "@/shared/components/portfolio/ProjectDetailsSplit";
import type { ProjectGalleryProps } from "@/shared/components/portfolio/ProjectGallery";
import type { ProjectNarrativeProps } from "@/shared/components/portfolio/ProjectNarrative";
import type { ProjectOverviewProps } from "@/shared/components/portfolio/ProjectOverview";
import type { ProjectSpacesProps } from "@/shared/components/portfolio/ProjectSpaces";

export const PORTFOLIO_CATEGORIES = [
  "All Projects",
  "Living Room",
  "Kitchen",
  "Bedroom",
  "Dining",
  "Wardrobe",
  "Entire Home",
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export interface PortfolioProjectDetail {
  banner: BannerProps;
  overview: ProjectOverviewProps;
  gallery: ProjectGalleryProps;
  narrative: ProjectNarrativeProps;
  spaces: ProjectSpacesProps;
  details: ProjectDetailsSplitProps;
  relatedSlugs?: readonly string[];
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  location: string;
  scope: string;
  category: Exclude<PortfolioCategory, "All Projects">;
  image: string;
  alt: string;
  href: string;
  detail?: PortfolioProjectDetail;
}

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    id: "urban-3-bhk-living-1",
    slug: "urban-3-bhk-home",
    title: "Urban 3 BHK Home 1",
    location: "Bengaluru",
    scope: "Modular Interiors",
    category: "Living Room",
    image: "/images/imgmodular/portfolio/image1.png",
    alt: "Warm contemporary living and dining area with a round brass-toned coffee table and marble TV wall",
    href: "/portfolio/urban-3-bhk-home",
    detail: {
      banner: {
        eyebrow: "Portfolio",
        title: "Spaces We've Brought to Life.",
        description:
          "Discover our collection of thoughtfully designed interiors, where functionality meets refined aesthetics.",
        imageSrc: "/images/imgmodular/portfolio1/banner.png",
        imageAlt:
          "Warm modular living room with fluted walnut wall paneling, lit sculpture niche, and cream sectional sofa",
      },
      overview: {
        eyebrow: "PROJECT OVERVIEW",
        heading: "An urban home, made for everyday living.",
        description:
          "A Bengaluru apartment with a practical, pared-back approach to modular interiors. A neutral material palette and well-planned storage keep the rooms feeling open while making space for everyday family routines.",
        specs: [
          { label: "PROJECT TYPE", value: "Residential · 3 BHK" },
          { label: "BUILT-UP AREA", value: "[Area to confirm]" },
          { label: "LOCATION", value: "Bengaluru, Karnataka" },
          { label: "YEAR", value: "[Year to confirm]" },
          { label: "SCOPE", value: "Modular interiors" },
        ],
      },
      gallery: {
        eyebrow: "THE GALLERY",
        heading: "A closer look",
        caption: "Project views and illustrative references for individual spaces.",
        mainImage: {
          src: "/images/imgmodular/portfolio1/img1.png",
          alt: "Living room with a neutral sofa, round brass-toned coffee table, and textured marble TV wall",
        },
        images: [
          {
            src: "/images/imgmodular/portfolio1/img2.png",
            alt: "Open-plan living and dining area with full-height sheer curtains, chandelier, and geometric pendant lights",
          },
          {
            src: "/images/imgmodular/portfolio1/img5.png",
            alt: "Master bedroom with dark walnut wall panelling, upholstered headboard, and warm bedside pendant lights",
          },
          {
            src: "/images/imgmodular/portfolio1/img3.png",
            alt: "U-shaped modular kitchen with white lower cabinets, charcoal upper units, and patterned tile backsplash",
          },
          {
            src: "/images/imgmodular/portfolio1/img4.png",
            alt: "Dining space with a solid wood table, upholstered chairs, and a backlit walnut crockery unit",
          },
        ],
      },
      narrative: {
        eyebrow: "DESIGN PHILOSOPHY",
        heading: "A quieter backdrop for everyday life.",
        description:
          "A home should feel easy to live in. Rather than making every room a statement, the design uses a consistent palette so the spaces feel connected. The warmth comes from texture and daylight; integrated storage gives everyday essentials a place without drawing attention to them.",
      },
      spaces: {
        eyebrow: "ROOM BY ROOM",
        heading: "Spaces in this home",
        footnote: "Some room photographs are illustrative references.",
        spaces: [
          {
            title: "Living Room",
            description:
              "A comfortable place to gather, with storage kept along the perimeter.",
            image: {
              src: "/images/imgmodular/portfolio1/img1.png",
              alt: "Living room with neutral sofa, round brass coffee table, and textured TV console",
            },
          },
          {
            title: "Kitchen",
            description:
              "A practical work area with frequently used items close at hand.",
            image: {
              src: "/images/imgmodular/portfolio1/img3.png",
              alt: "U-shaped modular kitchen with white base cabinets and charcoal upper units",
            },
          },
          {
            title: "Bedroom",
            description:
              "Soft finishes and storage that leave the sleeping area uncluttered.",
            image: {
              src: "/images/imgmodular/portfolio1/img5.png",
              alt: "Bedroom with walnut wall panelling, upholstered headboard, and warm bedside lamps",
            },
          },
          {
            title: "Dining",
            description:
              "A place for everyday meals, with serveware close to the table.",
            image: {
              src: "/images/imgmodular/portfolio1/img4.png",
              alt: "Dining area with wooden table, upholstered chairs, and backlit walnut crockery unit",
            },
          },
        ],
      },
      details: {
        eyebrow: "PROJECT DETAILS",
        heading: "Designing for the way a family lives",
        paragraphs: [
          "Storage sits near the activities it supports: by the sofa, close to the dining table and along the working edge of the kitchen. Keeping cabinetry to the sides leaves circulation routes open.",
          "Wood tones, muted upholstery and matte surfaces give the rooms a common thread without making them feel identical.",
        ],
        image: {
          src: "/images/imgmodular/portfolio1/img7.png",
          alt: "Open-plan living and dining room with full-height curtains, chandelier, and integrated side cabinetry",
        },
      },
      relatedSlugs: [
        "complete-home-interior",
        "urban-3-bhk-residence",
        "contemporary-kitchen-2",
      ],
    },
  },
  {
    id: "contemporary-kitchen-1",
    slug: "contemporary-kitchen",
    title: "Contemporary Kitchen 2",
    location: "Bengaluru",
    scope: "Modular Kitchen",
    category: "Kitchen",
    image: "/images/imgmodular/portfolio/image2.png",
    alt: "Modern living room with classic wall paneling, modular dark brown sectional sofa, and fluted console",
    href: "#estimate",
  },
  {
    id: "urban-3-bhk-living-2",
    slug: "urban-3-bhk-living",
    title: "Urban 3 BHK Home 3",
    location: "Bengaluru",
    scope: "Modular Interiors",
    category: "Living Room",
    image: "/images/imgmodular/portfolio/image1.png",
    alt: "Open-plan modular living and dining space with neutral upholstery and warm accent lighting",
    href: "#estimate",
  },
  {
    id: "serene-bedroom-suite",
    slug: "serene-bedroom-suite",
    title: "Serene Bedroom Suite 4",
    location: "Bengaluru",
    scope: "Bedroom Interiors",
    category: "Bedroom",
    image: "/images/imgmodular/portfolio/image2.png",
    alt: "Refined modular suite with moulded beige walls, dark sectional seating, and minimalist decor",
    href: "#estimate",
  },
  {
    id: "elegant-dining-space",
    slug: "elegant-dining-space",
    title: "Elegant Dining Space 5",
    location: "Bengaluru",
    scope: "Dining Interiors",
    category: "Dining",
    image: "/images/imgmodular/portfolio/image1.png",
    alt: "Integrated living and dining layout with pendant lighting and wood-panelled backdrop",
    href: "#estimate",
  },
  {
    id: "custom-wardrobe",
    slug: "custom-wardrobe",
    title: "Custom Wardrobe 6",
    location: "Bengaluru",
    scope: "Storage Solutions",
    category: "Wardrobe",
    image: "/images/imgmodular/portfolio/image2.png",
    alt: "Tailored modular storage console and contemporary seating in a panelled room",
    href: "#estimate",
  },
  {
    id: "complete-home-interior",
    slug: "complete-home-interior",
    title: "Complete Home Interior 7",
    location: "Bengaluru",
    scope: "Modular Interiors",
    category: "Entire Home",
    image: "/images/imgmodular/portfolio/image1.png",
    alt: "Complete modular home interior combining living lounge, dining area, and custom TV console",
    href: "#estimate",
  },
  {
    id: "urban-3-bhk-entire-home",
    slug: "urban-3-bhk-residence",
    title: "Urban 3 BHK Home 8",
    location: "Bengaluru",
    scope: "Modular Interiors",
    category: "Entire Home",
    image: "/images/imgmodular/portfolio/image2.png",
    alt: "Spacious modular residence featuring warm wall panelling and bespoke seating",
    href: "#estimate",
  },
  {
    id: "contemporary-kitchen-2",
    slug: "contemporary-kitchen-2",
    title: "Contemporary Kitchen 9",
    location: "Bengaluru",
    scope: "Modular Kitchen",
    category: "Kitchen",
    image: "/images/imgmodular/portfolio/image1.png",
    alt: "Modular home interior looking toward kitchen cabinetry and dining space",
    href: "#estimate",
  },
  {
    id: "urban-3-bhk-entire-next",
    slug: "urban-3-bhk-home-next",
    title: "Urban 3 BHK Home 10",
    location: "Bengaluru",
    scope: "Modular Interiors",
    category: "Entire Home",
    image: "/images/imgmodular/portfolio/image2.png",
    alt: "Spacious modular residence featuring warm wall panelling and bespoke seating",
    href: "#estimate",
  },
] as const;

export const getPortfolioProject = (slug: string) =>
  PORTFOLIO_PROJECTS.find((project) => project.slug === slug && project.detail);

export const getRelatedPortfolioProjects = (
  currentSlug: string,
  relatedSlugs?: readonly string[],
) => {
  const candidates = relatedSlugs?.length
    ? relatedSlugs
        .map((slug) => PORTFOLIO_PROJECTS.find((project) => project.slug === slug))
        .filter((project): project is PortfolioProject => Boolean(project))
    : PORTFOLIO_PROJECTS.filter((project) => project.slug !== currentSlug).slice(
        0,
        3,
      );

  return candidates.map(
    ({ id, slug, title, location, scope, image, alt, href, detail }) => ({
      id,
      title,
      location,
      scope,
      image,
      alt,
      href: detail ? `/portfolio/${slug}` : href,
    }),
  );
};
