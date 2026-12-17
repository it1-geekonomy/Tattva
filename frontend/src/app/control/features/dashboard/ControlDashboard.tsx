"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileEdit,
  FolderKanban,
  Mail,
} from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { StatusBadge } from "../../components/CmsCollectionShell";
import { adminApi, isRecord, type AdminUser } from "../../lib/admin-api";
import { collectionGroups } from "../../lib/collections";

const collectionCount = collectionGroups.reduce(
  (count, group) => count + group.items.length,
  0,
);

type DashboardSummary = {
  totalContentItems: number;
  publishedCount: number;
  draftCount: number;
  totalLeads: number;
  estimateLeads: number;
  contactLeads: number;
};

type RecentLead = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  formType: string;
  projectType: string;
  projectLocation: string;
  createdAt: string;
};

type DashboardData = {
  summary: DashboardSummary;
  sectionCounts: Record<string, number>;
  recentLeads: RecentLead[];
};

function num(value: unknown): number {
  return typeof value === "number" ? value : 0;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseDashboard(payload: unknown): DashboardData | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null;
  const data = payload.data;
  const summaryRaw = isRecord(data.summary) ? data.summary : {};
  const countsRaw = isRecord(data.sectionCounts) ? data.sectionCounts : {};
  const leadsRaw = Array.isArray(data.recentLeads) ? data.recentLeads : [];

  const sectionCounts: Record<string, number> = {};
  for (const [k, v] of Object.entries(countsRaw)) {
    if (typeof v === "number") sectionCounts[k] = v;
  }

  return {
    summary: {
      totalContentItems: num(summaryRaw.totalContentItems),
      publishedCount: num(summaryRaw.publishedCount),
      draftCount: num(summaryRaw.draftCount),
      totalLeads: num(summaryRaw.totalLeads),
      estimateLeads: num(summaryRaw.estimateLeads),
      contactLeads: num(summaryRaw.contactLeads),
    },
    sectionCounts,
    recentLeads: leadsRaw.filter(isRecord).map((lead) => ({
      id: str(lead.id),
      fullName: str(lead.fullName),
      email: str(lead.email),
      phone: str(lead.phone),
      formType: str(lead.formType) || "normal",
      projectType: str(lead.projectType),
      projectLocation: str(lead.projectLocation),
      createdAt: str(lead.createdAt).slice(0, 10),
    })),
  };
}

export function ControlDashboard() {
  return (
    <ControlWorkspace>
      {(user) => <ControlDashboardContent user={user} />}
    </ControlWorkspace>
  );
}

function ControlDashboardContent({ user }: { user: AdminUser }) {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    void adminApi("/dashboard")
      .then((res) => {
        if (!active) return;
        const parsed = parseDashboard(res);
        if (parsed) {
          setDashboard(parsed);
          setErrorMessage("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load dashboard metrics.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = dashboard?.summary;
  const counts = dashboard?.sectionCounts ?? {};
  const recentLeads = dashboard?.recentLeads ?? [];

  return (
    <>
      <header id="overview">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
          Tattva CMS
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3 sm:mt-2">
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            Good to see you, {user.fullName.split(" ")[0]}.
          </h1>
          <Link
            className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#e6dfe0] bg-white px-3 text-xs font-medium text-[#554d4f] transition hover:border-[#c9a0aa] hover:text-[#921f40] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
            href="/"
            target="_blank"
          >
            View website
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Live overview across Premium, Modular, and shared CMS sections.
        </p>
      </header>

      {errorMessage ? (
        <p
          className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <section
        aria-label="Workspace summary"
        className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#777173]">Total CMS items</span>
            <span className="grid size-9 place-items-center rounded-md bg-[#f8eef1] text-[#ac2a4e]">
              <FolderKanban className="size-[18px]" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-[#292526]">
            {isLoading ? "—" : (summary?.totalContentItems ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#91888a]">
            Across {collectionCount} CMS sections
          </p>
        </div>

        <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#777173]">Published</span>
            <span className="grid size-9 place-items-center rounded-md bg-[#eaf0eb] text-[#58715e]">
              <CheckCircle2 className="size-[18px]" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-[#292526]">
            {isLoading ? "—" : (summary?.publishedCount ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#91888a]">
            Live on Premium & Modular
          </p>
        </div>

        <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#777173]">Drafts</span>
            <span className="grid size-9 place-items-center rounded-md bg-[#f5efe5] text-[#946b2d]">
              <FileEdit className="size-[18px]" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-[#292526]">
            {isLoading ? "—" : (summary?.draftCount ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#91888a]">Awaiting publication</p>
        </div>

        <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#777173]">Total leads</span>
            <span className="grid size-9 place-items-center rounded-md bg-[#f1eef7] text-[#685989]">
              <Mail className="size-[18px]" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold text-[#292526]">
            {isLoading ? "—" : (summary?.totalLeads ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#91888a]">
            {isLoading
              ? "Loading enquiries..."
              : `${summary?.estimateLeads ?? 0} estimate · ${summary?.contactLeads ?? 0} contact`}
          </p>
        </div>
      </section>

      <section
        aria-label="Recent estimate leads"
        className="mt-8 overflow-hidden rounded-lg border border-[#ece6e6] bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ebeb] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#332e30]">
              Recent estimate leads
            </h2>
            <p className="mt-0.5 text-xs text-[#8b8285]">
              Latest enquiries submitted from the Modular website
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#921f40] hover:underline"
            href="/control/modular/estimate-leads"
          >
            View all leads
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <p className="px-5 py-8 text-center text-sm text-[#777173]">
            Loading recent leads...
          </p>
        ) : recentLeads.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-[#8b8285]">
            No estimate leads received yet.
          </p>
        ) : (
          <>
            <div className="divide-y divide-[#f0ebeb] lg:hidden">
              {recentLeads.map((lead) => (
                <article className="space-y-2 p-4" key={lead.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#332e30]">
                        {lead.fullName}
                      </p>
                      <p className="truncate text-xs text-[#554d4f]">
                        {lead.email}
                      </p>
                      {lead.phone ? (
                        <p className="text-xs text-[#8b8285]">{lead.phone}</p>
                      ) : null}
                    </div>
                    <StatusBadge status={lead.formType} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#716a6c]">
                    <span>
                      {lead.projectType || "—"}
                      {lead.projectLocation ? ` · ${lead.projectLocation}` : ""}
                    </span>
                    <span>{lead.createdAt || "—"}</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                  <tr>
                    <th className="px-4 py-3" scope="col">
                      Name
                    </th>
                    <th className="px-4 py-3" scope="col">
                      Contact
                    </th>
                    <th className="px-4 py-3" scope="col">
                      Project
                    </th>
                    <th className="px-3 py-3" scope="col">
                      Type
                    </th>
                    <th className="px-4 py-3 text-right" scope="col">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebeb] text-sm">
                  {recentLeads.map((lead) => (
                    <tr className="align-middle" key={lead.id}>
                      <th
                        className="px-4 py-3.5 font-semibold text-[#332e30]"
                        scope="row"
                      >
                        {lead.fullName}
                      </th>
                      <td className="px-4 py-3.5 text-[#554d4f]">
                        <div>{lead.email}</div>
                        <div className="text-xs text-[#8b8285]">{lead.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 text-[#716a6c]">
                        <div>{lead.projectType || "—"}</div>
                        {lead.projectLocation ? (
                          <div className="text-xs text-[#8b8285]">
                            {lead.projectLocation}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={lead.formType} />
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-[#716a6c]">
                        {lead.createdAt || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="mt-10" id="content">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#292526]">
              CMS sections
            </h2>
            <p className="mt-1 text-sm text-[#777173]">
              Jump directly to any section across Premium, Modular, or shared
              settings.
            </p>
          </div>
          <span className="text-xs font-medium text-[#8b8285]">
            {collectionCount} sections
          </span>
        </div>

        <div className="mt-5 space-y-8">
          {collectionGroups.map((group) => (
            <section
              aria-labelledby={`group-${group.id}`}
              className="scroll-mt-8"
              key={group.id}
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h3
                  className={`text-xs font-bold uppercase tracking-[0.14em] ${group.color}`}
                  id={`group-${group.id}`}
                >
                  {group.label}
                </h3>
                <span className="text-xs text-[#91888a]">{group.scope}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const count = counts[item.id];
                  return (
                    <Link
                      className="group rounded-lg border border-[#ece6e6] bg-white p-5 transition hover:border-[#d9bac2] hover:shadow-sm"
                      href={item.href}
                      key={item.id}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid size-9 place-items-center rounded-md bg-[#f8eef1] text-[#ac2a4e]">
                          <Icon className="size-[18px]" />
                        </span>
                        {typeof count === "number" ? (
                          <span className="rounded-full bg-[#faf8f8] px-2.5 py-1 text-xs font-semibold text-[#554d4f]">
                            {count} {count === 1 ? "item" : "items"}
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-4 flex items-center justify-between font-semibold text-[#292526] group-hover:text-[#921f40]">
                        <span>{item.title}</span>
                        <ArrowRight className="size-4 opacity-0 transition group-hover:opacity-100" />
                      </h4>
                      <p className="mt-1 text-xs leading-5 text-[#8b8285]">
                        {item.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
