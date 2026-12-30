"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3, PieChart } from "lucide-react";
import { collectionGroups } from "../../lib/collections";

type DashboardChartsProps = {
  isLoading: boolean;
  publishedCount: number;
  draftCount: number;
  totalContentItems: number;
  estimateLeads: number;
  contactLeads: number;
  sectionCounts: Record<string, number>;
};

type SiteFilter = "all" | "premium" | "modular";

export function DashboardCharts({
  isLoading,
  publishedCount,
  draftCount,
  totalContentItems,
  estimateLeads,
  contactLeads,
  sectionCounts,
}: DashboardChartsProps) {
  const [siteFilter, setSiteFilter] = useState<SiteFilter>("all");

  const contentItems = collectionGroups
    .filter((group) =>
      siteFilter === "all"
        ? group.id === "premium" || group.id === "modular"
        : group.id === siteFilter,
    )
    .flatMap((group) =>
      group.items
        .filter((item) => item.id !== "estimate-leads")
        .map((item) => ({
          id: item.id,
          label: item.title,
          shortLabel:
            item.title.length > 12 ? `${item.title.slice(0, 11)}…` : item.title,
          href: item.href,
          site: group.id as "premium" | "modular",
          count: sectionCounts[item.id] ?? 0,
        })),
    );

  const maxBarCount = Math.max(
    1,
    ...contentItems.map((item) => item.count),
  );

  const totalLeads = estimateLeads + contactLeads;
  const estimatePct =
    totalLeads > 0 ? Math.round((estimateLeads / totalLeads) * 100) : 0;
  const contactPct = totalLeads > 0 ? 100 - estimatePct : 0;

  const statusTotal = Math.max(totalContentItems, publishedCount + draftCount);
  const publishedPct =
    statusTotal > 0 ? Math.round((publishedCount / statusTotal) * 100) : 0;
  const draftPct =
    statusTotal > 0 ? Math.round((draftCount / statusTotal) * 100) : 0;
  const otherCount = Math.max(0, statusTotal - publishedCount - draftCount);

  // SVG Donut geometry (r = 42, circumference ≈ 263.89)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const publishedDash =
    statusTotal > 0 ? (publishedCount / statusTotal) * circumference : 0;
  const draftDash =
    statusTotal > 0 ? (draftCount / statusTotal) * circumference : 0;

  return (
    <section
      aria-label="Dashboard analytics"
      className="mt-8 grid gap-6 xl:grid-cols-3"
    >
      {/* Bar Graph: Content by Section */}
      <div className="rounded-lg border border-[#ece6e6] bg-white p-5 xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-md bg-[#f8eef1] text-[#ac2a4e]">
              <BarChart3 className="size-[18px]" />
            </span>
            <div>
              <h2 className="font-semibold text-[#332e30]">
                Content by section
              </h2>
              <p className="text-xs text-[#8b8285]">
                Active items across Premium and Modular modules
              </p>
            </div>
          </div>

          <div
            aria-label="Filter chart by website"
            className="inline-flex rounded-md border border-[#e6dfe0] bg-[#faf8f8] p-0.5 text-xs"
            role="group"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "premium", label: "Premium" },
                { id: "modular", label: "Modular" },
              ] as const
            ).map((tab) => (
              <button
                aria-pressed={siteFilter === tab.id}
                className={`rounded px-2.5 py-1 font-medium transition ${
                  siteFilter === tab.id
                    ? "bg-white text-[#921f40] shadow-xs"
                    : "text-[#716a6c] hover:text-[#292526]"
                }`}
                key={tab.id}
                onClick={() => setSiteFilter(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="mt-6 grid h-56 place-items-center text-sm text-[#777173]">
            Loading chart...
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto pb-2">
            <div className="relative flex h-56 min-w-[540px] items-end gap-2 border-b border-[#ece6e6] px-2 pt-6">
              {/* Subtle horizontal reference lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-6 bottom-0 flex flex-col justify-between"
              >
                <span className="border-t border-dashed border-[#f0ebeb]" />
                <span className="border-t border-dashed border-[#f0ebeb]" />
                <span className="border-t border-dashed border-[#f0ebeb]" />
              </div>

              {contentItems.map((item) => {
                const heightPct =
                  item.count > 0
                    ? Math.max(8, Math.round((item.count / maxBarCount) * 100))
                    : 3;
                const barColor =
                  item.site === "premium"
                    ? "bg-[#ac2a4e] hover:bg-[#8f1f3e]"
                    : "bg-[#58715e] hover:bg-[#465c4b]";

                return (
                  <Link
                    className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    href={item.href}
                    key={item.id}
                    title={`${item.label} (${item.site}): ${item.count}`}
                  >
                    <span className="text-[11px] font-semibold text-[#554d4f] transition group-hover:text-[#292526]">
                      {item.count}
                    </span>
                    <div
                      className={`w-full max-w-[32px] rounded-t-md transition-all duration-300 ${
                        item.count > 0 ? barColor : "bg-[#ede8e9]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </Link>
                );
              })}
            </div>

            <div className="mt-2 flex min-w-[540px] gap-2 px-2">
              {contentItems.map((item) => (
                <Link
                  className="flex-1 truncate text-center text-[10px] font-medium text-[#777173] hover:text-[#921f40]"
                  href={item.href}
                  key={`${item.id}-label`}
                  title={item.label}
                >
                  {item.shortLabel}
                </Link>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#716a6c]">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#ac2a4e]" />
                Premium website
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#58715e]" />
                Modular website
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Donut & Leads Breakdown */}
      <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#ece6e6] bg-white p-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-md bg-[#eaf0eb] text-[#58715e]">
              <PieChart className="size-[18px]" />
            </span>
            <div>
              <h2 className="font-semibold text-[#332e30]">
                Publishing & leads
              </h2>
              <p className="text-xs text-[#8b8285]">
                Content status & enquiry mix
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-6 grid h-40 place-items-center text-sm text-[#777173]">
              Loading summary...
            </div>
          ) : (
            <div className="mt-5 flex items-center gap-5">
              <div className="relative size-28 shrink-0">
                <svg
                  aria-label={`Published ${publishedPct} percent`}
                  className="-rotate-90 size-full"
                  viewBox="0 0 100 100"
                >
                  <circle
                    cx="50"
                    cy="50"
                    fill="none"
                    r={radius}
                    stroke="#f0ebeb"
                    strokeWidth="12"
                  />
                  {draftDash > 0 ? (
                    <circle
                      cx="50"
                      cy="50"
                      fill="none"
                      r={radius}
                      stroke="#ac2a4e"
                      strokeDasharray={`${draftDash} ${circumference}`}
                      strokeDashoffset={-publishedDash}
                      strokeWidth="12"
                    />
                  ) : null}
                  {publishedDash > 0 ? (
                    <circle
                      cx="50"
                      cy="50"
                      fill="none"
                      r={radius}
                      stroke="#58715e"
                      strokeDasharray={`${publishedDash} ${circumference}`}
                      strokeWidth="12"
                    />
                  ) : null}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-semibold text-[#292526]">
                    {publishedPct}%
                  </span>
                  <span className="text-[10px] text-[#8b8285]">Published</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[#554d4f]">
                    <span className="size-2.5 rounded-full bg-[#58715e]" />
                    Published
                  </span>
                  <span className="font-semibold text-[#292526]">
                    {publishedCount} ({publishedPct}%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[#554d4f]">
                    <span className="size-2.5 rounded-full bg-[#ac2a4e]" />
                    Drafts
                  </span>
                  <span className="font-semibold text-[#292526]">
                    {draftCount} ({draftPct}%)
                  </span>
                </div>
                {otherCount > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#554d4f]">
                      <span className="size-2.5 rounded-full bg-[#e6dfe0]" />
                      Other
                    </span>
                    <span className="font-semibold text-[#292526]">
                      {otherCount}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#f0ebeb] pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#332e30]">
              Enquiries breakdown
            </span>
            <span className="text-[#8b8285]">{totalLeads} total</span>
          </div>
          <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[#f0ebeb]">
            {estimatePct > 0 ? (
              <div
                className="bg-[#58715e] transition-all"
                style={{ width: `${estimatePct}%` }}
              />
            ) : null}
            {contactPct > 0 ? (
              <div
                className="bg-[#685989] transition-all"
                style={{ width: `${contactPct}%` }}
              />
            ) : null}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <Link
              className="rounded-md bg-[#faf8f8] px-3 py-2 transition hover:bg-[#eaf0eb]"
              href="/control/modular/estimate-leads"
            >
              <span className="block text-[#777173]">Estimate leads</span>
              <span className="mt-0.5 block font-semibold text-[#292526]">
                {estimateLeads} ({estimatePct}%)
              </span>
            </Link>
            <Link
              className="rounded-md bg-[#faf8f8] px-3 py-2 transition hover:bg-[#f1eef7]"
              href="/control/contact-leads"
            >
              <span className="block text-[#777173]">Contact leads</span>
              <span className="mt-0.5 block font-semibold text-[#292526]">
                {contactLeads} ({contactPct}%)
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
