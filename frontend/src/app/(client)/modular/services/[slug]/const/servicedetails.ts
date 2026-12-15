import type { BannerProps } from "@/shared/components/modularbanner";
import type { ServiceIntroProps } from "../components/ServiceIntro";
import type { ServiceLayoutsProps } from "../components/ServiceLayouts";
import type { ServiceDesignDetailsProps } from "../components/ServiceDesignDetails";

interface ModularServiceDetail {
  slug: string;
  banner: BannerProps;
  intro: ServiceIntroProps;
  layouts: ServiceLayoutsProps;
  designDetails: ServiceDesignDetailsProps;
}

export const MODULAR_SERVICE_DETAILS: readonly ModularServiceDetail[] = [
  {
    slug: "modular-kitchen",
    designDetails: {
      eyebrow: "DESIGN DETAILS",
      heading: "Considered at every touchpoint",
      imageSrc: "/images/imgmodular/services1/Stone-worktop.png",
      imageAlt:
        "Wood and olive kitchen cabinetry beside a stone island and pendant lighting",
      details: [
        {
          title: "Cabinetry & storage",
          description:
            "Plan deep drawers for cookware, pull-outs for pantry staples and dedicated space for what you reach for every day.",
        },
        {
          title: "Materials & finishes",
          description:
            "Compare cabinet fronts, handles, worktops and splashbacks together so they suit both the space and how you use it.",
        },
        {
          title: "Appliances & lighting",
          description:
            "Agree on appliance locations, service points and task lighting early so each has a place in the plan.",
        },
      ],
    },
    layouts: {
      eyebrow: "KITCHEN LAYOUTS",
      heading: "Find the right layout",
      description:
        "Start with your floor plan and how you cook. These three layouts offer different ways to balance worktop space, storage and movement.",
      layouts: [
        {
          number: "01",
          title: "L-shaped kitchen",
          description:
            "Two adjoining runs keep the centre open. A good fit for corners and open-plan homes.",
          imageSrc: "/images/imgmodular/services1/Layout-1.png",
          imageAlt:
            "L-shaped kitchen with pale wood cabinetry and dark worktops",
        },
        {
          number: "02",
          title: "U-shaped kitchen",
          description:
            "Three sides of cabinetry put prep, cooking and storage within easy reach.",
          imageSrc: "/images/imgmodular/services1/Layout-2.png",
          imageAlt:
            "U-shaped kitchen with white cabinets and patterned backsplash",
        },
        {
          number: "03",
          title: "Island kitchen",
          description:
            "A freestanding island adds prep space and a spot for people to gather.",
          imageSrc: "/images/imgmodular/services1/Layout-3.png",
          imageAlt: "Sunlit kitchen with a central wood island and seating",
        },
      ],
    },
    intro: {
      eyebrow: "THE KITCHEN, RECONSIDERED",
      headingLines: ["A place for everything.", "Room to live."],
      paragraphs: [
        "A kitchen should work as well on a busy weekday as it does when friends come over. We plan the layout, cabinetry and storage around how you move, cook and clean.",
        "From appliance placement to the finish on each cabinet front, every choice helps make the space easier to use.",
      ],
    },
    banner: {
      eyebrow: "Services",
      title: "Modular Kitchen",
      description: "Designed around the way you cook, gather and live.",
      imageSrc: "/images/imgmodular/services1/service-modular-kitchen.png",
      imageAlt:
        "Modular kitchen with warm wood cabinetry, a stone island and large windows",
    },
  },
];

export function getModularServiceDetail(slug: string) {
  return MODULAR_SERVICE_DETAILS.find((service) => service.slug === slug);
}
