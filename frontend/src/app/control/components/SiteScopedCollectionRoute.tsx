"use client";

import { useParams } from "next/navigation";
import { FaqsManager } from "../features/faqs/FaqsManager";
import { HomeBannersManager } from "../features/home-banners/HomeBannersManager";
import { ModularProjectsManager } from "../features/projects/ModularProjectsManager";
import { PremiumProjectsManager } from "../features/projects/PremiumProjectsManager";
import { ModularServicesManager } from "../features/services/ModularServicesManager";
import { PremiumServicesManager } from "../features/services/PremiumServicesManager";
import { SiteContentManager } from "../features/site-content/SiteContentManager";
import type { SiteType } from "../lib/collections";

type Resource = "home-banners" | "services" | "projects" | "faqs";

function isSiteType(value: string): value is SiteType {
  return value === "premium" || value === "modular";
}

export function SiteScopedCollectionRoute({
  resource,
}: {
  resource: Resource;
}) {
  const { siteType } = useParams<{ siteType: string }>();

  if (!isSiteType(siteType)) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <p className="text-sm text-[#777173]" role="alert">
          This website section is not available.
        </p>
      </main>
    );
  }

  if (resource === "home-banners") {
    return <HomeBannersManager siteType={siteType} />;
  }

  if (resource === "faqs") {
    return <FaqsManager siteType={siteType} />;
  }

  if (resource === "services") {
    return siteType === "modular" ? (
      <ModularServicesManager />
    ) : (
      <PremiumServicesManager />
    );
  }

  if (resource === "projects") {
    return siteType === "modular" ? (
      <ModularProjectsManager />
    ) : (
      <PremiumProjectsManager />
    );
  }

  return <SiteContentManager resource={resource} siteType={siteType} />;
}
