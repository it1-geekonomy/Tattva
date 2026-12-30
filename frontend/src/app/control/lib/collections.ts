import {
  FileText,
  FolderKanban,
  Image,
  CircleHelp,
  Mail,
  Quote,
  Settings,
  ShieldCheck,
  Users,
  BadgeIndianRupee,
  type LucideIcon,
} from "lucide-react";

export type SiteType = "premium" | "modular";

export type CmsCollection = {
  id: string;
  siteType?: SiteType;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

export type CmsCollectionGroup = {
  id: string;
  label: string;
  scope: string;
  color: string;
  items: CmsCollection[];
};

export const collectionGroups: CmsCollectionGroup[] = [
  {
    id: "premium",
    label: "Premium website",
    scope: "Content for the Premium website",
    color: "text-[#ac2a4e]",
    items: [
      {
        id: "premium-home-banners",
        siteType: "premium",
        title: "Home banners",
        description: "Homepage banners shown on the Premium website.",
        href: "/control/premium/home-banners",
        icon: Image,
      },
      {
        id: "premium-services",
        siteType: "premium",
        title: "Services",
        description: "Services shown on the Premium website.",
        href: "/control/premium/services",
        icon: Settings,
      },
      {
        id: "premium-projects",
        siteType: "premium",
        title: "Our Work",
        description: "Our Work and Homepage projects shown on the Premium website.",
        href: "/control/premium/projects",
        icon: FolderKanban,
      },
      {
        id: "premium-featured-projects",
        siteType: "premium",
        title: "Featured Projects",
        description: "Featured projects and case studies for the Premium website.",
        href: "/control/premium/featured-projects",
        icon: FolderKanban,
      },
      {
        id: "premium-faqs",
        siteType: "premium",
        title: "FAQs",
        description: "Frequently asked questions for the Premium website.",
        href: "/control/premium/faqs",
        icon: CircleHelp,
      },
      {
        id: "stats",
        siteType: "premium",
        title: "Stats",
        description: "Premium homepage statistics.",
        href: "/control/premium/stats",
        icon: FolderKanban,
      },
      {
        id: "teams",
        siteType: "premium",
        title: "Teams",
        description: "Team profiles for the Premium website.",
        href: "/control/premium/teams",
        icon: Users,
      },
      {
        id: "testimonials",
        siteType: "premium",
        title: "Testimonials",
        description: "Homeowner stories for the Premium website.",
        href: "/control/premium/testimonials",
        icon: Quote,
      },
    ],
  },
  {
    id: "modular",
    label: "Modular website",
    scope: "Content for the Modular website",
    color: "text-[#58715e]",
    items: [
      {
        id: "modular-home-banners",
        siteType: "modular",
        title: "Home banners",
        description: "Homepage banners shown on the Modular website.",
        href: "/control/modular/home-banners",
        icon: Image,
      },
      {
        id: "modular-services",
        siteType: "modular",
        title: "Services",
        description: "Services shown on the Modular website.",
        href: "/control/modular/services",
        icon: Settings,
      },
      {
        id: "modular-projects",
        siteType: "modular",
        title: "Portfolio",
        description: "Portfolio and Homepage projects shown on the Modular website.",
        href: "/control/modular/projects",
        icon: FolderKanban,
      },
      {
        id: "modular-faqs",
        siteType: "modular",
        title: "FAQs",
        description: "Frequently asked questions for the Modular website.",
        href: "/control/modular/faqs",
        icon: CircleHelp,
      },
      {
        id: "modular-pricing",
        siteType: "modular",
        title: "Pricing",
        description: "Pricing packages and comparison shown on the Modular website.",
        href: "/control/modular/pricing",
        icon: BadgeIndianRupee,
      },
      {
        id: "blogs",
        siteType: "modular",
        title: "Blogs",
        description: "Articles published on the Modular website.",
        href: "/control/modular/blogs",
        icon: FileText,
      },
      {
        id: "estimate-leads",
        siteType: "modular",
        title: "Estimate leads",
        description: "Estimate enquiries from the Modular website.",
        href: "/control/modular/estimate-leads",
        icon: Image,
      },
    ],
  },
  {
    id: "common",
    label: "Common",
    scope: "Both website experiences",
    color: "text-[#685989]",
    items: [
      {
        id: "users",
        title: "Users",
        description: "Admin accounts for the CMS.",
        href: "/control/users",
        icon: Users,
        adminOnly: true,
      },
      {
        id: "contact-leads",
        title: "Contact leads",
        description: "Contact enquiries from both websites.",
        href: "/control/contact-leads",
        icon: Mail,
      },
      {
        id: "terms-and-conditions",
        title: "Terms & Conditions",
        description: "Terms shared across both websites.",
        href: "/control/terms-and-conditions",
        icon: FileText,
        adminOnly: true,
      },
      {
        id: "privacy-policy",
        title: "Privacy Policy",
        description: "Privacy policy shared across both websites.",
        href: "/control/privacy-policy",
        icon: ShieldCheck,
        adminOnly: true,
      },
    ],
  },
];
