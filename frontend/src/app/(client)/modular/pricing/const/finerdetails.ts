export type PackageKey = "essential" | "signature" | "bespoke";

export interface PackageColumn {
  key: PackageKey;
  name: string;
  homeSize: string;
  featured?: boolean;
}

export interface InclusionCell {
  label: string;
  included?: boolean;
}

export interface InclusionRow {
  feature: string;
  values: Record<PackageKey, InclusionCell>;
}

export interface InclusionCategory {
  category: string;
  rows: readonly InclusionRow[];
}

export const FINER_DETAILS_HEADER = {
  eyebrow: "THE FINER DETAILS",
  title: "A closer look at your package.",
  subtitleLines: [
    "Considered essentials. Thoughtful additions.",
    "Find what feels right for your home.",
  ],
  tableLabel: "PACKAGE INCLUSIONS",
  disclaimer:
    "Materials, finishes and service scope will be confirmed in your personalised proposal.",
} as const;

export const PACKAGE_COLUMNS: readonly PackageColumn[] = [
  {
    key: "essential",
    name: "Essential",
    homeSize: "2 BHK Homes",
  },
  {
    key: "signature",
    name: "Signature",
    homeSize: "3 BHK Homes",
    featured: true,
  },
  {
    key: "bespoke",
    name: "Bespoke",
    homeSize: "4 BHK Homes",
  },
] as const;

export const FINER_DETAILS_CATEGORIES: readonly InclusionCategory[] = [
  {
    category: "Kitchen",
    rows: [
      {
        feature: "Modular kitchen",
        values: {
          essential: { label: "Included", included: true },
          signature: { label: "Complete", included: true },
          bespoke: { label: "Premium", included: true },
        },
      },
    ],
  },
  {
    category: "Bedroom & Storage",
    rows: [
      {
        feature: "Bedroom wardrobes",
        values: {
          essential: { label: "Included", included: true },
          signature: { label: "All bedrooms", included: true },
          bespoke: { label: "All bedrooms", included: true },
        },
      },
      {
        feature: "Storage solutions",
        values: {
          essential: { label: "Space-saving" },
          signature: { label: "Utility & service areas" },
          bespoke: { label: "Fully customised", included: true },
        },
      },
    ],
  },
  {
    category: "Living & Dining",
    rows: [
      {
        feature: "TV unit & living storage",
        values: {
          essential: { label: "Included", included: true },
          signature: { label: "Included", included: true },
          bespoke: { label: "Included", included: true },
        },
      },
      {
        feature: "Dining solutions",
        values: {
          essential: { label: "On request" },
          signature: { label: "Included", included: true },
          bespoke: { label: "Complete", included: true },
        },
      },
    ],
  },
  {
    category: "Materials & Finishes",
    rows: [
      {
        feature: "Materials & finish selection",
        values: {
          essential: { label: "To be agreed" },
          signature: { label: "To be agreed" },
          bespoke: { label: "To be agreed" },
        },
      },
    ],
  },
  {
    category: "Additional Services",
    rows: [
      {
        feature: "Civil & electrical",
        values: {
          essential: { label: "Basic support" },
          signature: { label: "Coordination" },
          bespoke: { label: "Design coordination" },
        },
      },
      {
        feature: "Lighting coordination",
        values: {
          essential: { label: "On request" },
          signature: { label: "Included", included: true },
          bespoke: { label: "Scope to be agreed" },
        },
      },
      {
        feature: "End-to-end design coordination",
        values: {
          essential: { label: "On request" },
          signature: { label: "On request" },
          bespoke: { label: "Included", included: true },
        },
      },
    ],
  },
] as const;
