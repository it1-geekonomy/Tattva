import type { BannerProps } from "@/shared/components/modularbanner";
import type { ProjectDetailsSplitProps } from "@/shared/components/portfolio/ProjectDetailsSplit";
import type { ProjectGalleryProps } from "@/shared/components/portfolio/ProjectGallery";
import type { ProjectNarrativeProps } from "@/shared/components/portfolio/ProjectNarrative";
import type { ProjectOverviewProps } from "@/shared/components/portfolio/ProjectOverview";
import type { ProjectSpacesProps } from "@/shared/components/portfolio/ProjectSpaces";
import { URBAN_3_BHK_HOME_DETAIL } from "./urban-3-bhk-home";

export const CARDS_PER_PAGE = 9;
export const TWO_COL_CARDS_PER_PAGE = 10;

export const PAGINATION_BUTTON_CLASS =
  "flex size-8 cursor-pointer sm:size-11 items-center justify-center border border-[#CDCDCD] bg-transparent text-[#1C140E] transition-colors duration-200 hover:border-[#721325] hover:bg-[#721325] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#721325] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#CDCDCD] disabled:hover:bg-transparent disabled:hover:text-[#1C140E]";

export type Direction = -1 | 0 | 1;

export const PANEL_VARIANTS = {
  enter: ({
    direction,
    reduceMotion,
  }: {
    direction: Direction;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    x: reduceMotion || direction === 0 ? 0 : direction * 36,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({
    direction,
    reduceMotion,
  }: {
    direction: Direction;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    x: reduceMotion || direction === 0 ? 0 : direction * -36,
  }),
};

export const PORTFOLIO_CATEGORIES = [
  "All Portfolio",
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
  category: Exclude<PortfolioCategory, "All Portfolio">;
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
    detail: URBAN_3_BHK_HOME_DETAIL,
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
