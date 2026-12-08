export const CATEGORIES = ["Residential", "Commercial", "Architectural"] as const;
export type Category = (typeof CATEGORIES)[number];

export const PROJECTS_INTRO = {
  heading: "Spaces That Inspire. Designed to Belong.",
  description: "Explore thoughtfully designed spaces where style meets functionality.",
};

const urban = {
  description:
    "At Modevan, we design with people in mind, creating environments that elevate daily life while standing as landmarks.",
  area: "6,500 sq. ft.",
  year: "2024",
  location: "Bengaluru, India",
};

const meridian = {
  description:
    "A modern commercial development that brings together architectural character, efficient planning and refined detailing to create a distinctive business environment.",
  area: "18,000 sq. ft.",
  year: "2025",
  location: "Bengaluru, India",
};

// Titles must be unique because the slug is made from them
const PROJECT_DATA = [
  { ...urban, title: "The Urban Workspace", image: "/ourwork/grid1.png" },
  { ...urban, title: "The Garden Residence", image: "/ourwork/grid2.png" },
  { ...meridian, title: "The Meridian Business Centre", image: "/ourwork/grid3.png" },
  { ...urban, title: "The Courtyard Home", image: "/ourwork/grid2.png" },
  { ...urban, title: "The Heritage Lounge", image: "/ourwork/grid1.png" },
  { ...meridian, title: "The Skyline Office", image: "/ourwork/grid3.png" },
  { ...urban, title: "The Maple Apartment", image: "/ourwork/grid1.png" },
  { ...meridian, title: "The Central Hub", image: "/ourwork/grid3.png" },
  { ...urban, title: "The Willow Villa", image: "/ourwork/grid2.png" },
];

const toSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const PROJECTS = CATEGORIES.flatMap((category) =>
  PROJECT_DATA.map((project) => ({
    ...project,
    category,
    slug: toSlug(project.title),
  }))
);

export type Project = (typeof PROJECTS)[number];