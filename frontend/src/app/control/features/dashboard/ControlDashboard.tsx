"use client";

import Link from "next/link";
import { ArrowUpRight, FolderKanban, ShieldCheck } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { collectionGroups } from "../../lib/collections";

const collectionCount = collectionGroups.reduce(
  (count, group) => count + group.items.length,
  0,
);

export function ControlDashboard() {
  return (
    <ControlWorkspace>
      {(user) => (
        <>
          <header
            className="flex flex-wrap items-start justify-between gap-5"
            id="overview"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
                Tattva CMS
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#292526]">
                Good to see you, {user.fullName.split(" ")[0]}.
              </h1>
              <p className="mt-2 text-sm text-[#777173]">
                Your website workspace is ready when you are.
              </p>
            </div>
            <Link
              className="inline-flex items-center gap-2 rounded-md border border-[#e6dfe0] bg-white px-4 py-2.5 text-sm font-medium text-[#554d4f] transition hover:border-[#c9a0aa] hover:text-[#921f40]"
              href="/"
              target="_blank"
            >
              View website
              <ArrowUpRight className="size-4" />
            </Link>
          </header>

          <section
            aria-label="Workspace summary"
            className="mt-8 grid gap-4 sm:grid-cols-3"
          >
            <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#777173]">CMS sections</span>
                <span className="grid size-9 place-items-center rounded-md bg-[#f8eef1] text-[#ac2a4e]">
                  <FolderKanban className="size-[18px]" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-semibold text-[#292526]">
                {collectionCount}
              </p>
              <p className="mt-1 text-xs text-[#91888a]">
                Across Premium, Modular and common
              </p>
            </div>
            <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#777173]">
                  Website experiences
                </span>
                <span className="grid size-9 place-items-center rounded-md bg-[#f5efe5] text-[#946b2d]">
                  <FolderKanban className="size-[18px]" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-semibold text-[#292526]">2</p>
              <p className="mt-1 text-xs text-[#91888a]">Premium and Modular</p>
            </div>
            <div className="rounded-lg border border-[#ece6e6] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#777173]">Session status</span>
                <span className="grid size-9 place-items-center rounded-md bg-[#eaf0eb] text-[#58715e]">
                  <ShieldCheck className="size-[18px]" />
                </span>
              </div>
              <p className="mt-4 text-xl font-semibold text-[#292526]">
                Signed in
              </p>
              <p className="mt-1 text-xs text-[#91888a]">
                {user.role.toLowerCase()} account
              </p>
            </div>
          </section>

          <section className="mt-10" id="content">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#292526]">
                  CMS sections
                </h2>
                <p className="mt-1 text-sm text-[#777173]">
                  Choose a section to see which website it belongs to.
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
                    <span className="text-xs text-[#91888a]">
                      {group.scope}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          className="scroll-mt-8 rounded-lg border border-[#ece6e6] bg-white p-5 transition hover:border-[#d8c2c7] hover:shadow-sm"
                          href={item.href}
                          id={item.id}
                          key={item.id}
                        >
                          <span
                            className={`grid size-10 place-items-center rounded-md bg-[#f8eef1] ${group.color}`}
                          >
                            <Icon className="size-[19px]" />
                          </span>
                          <h4 className="mt-4 text-base font-semibold text-[#332e30]">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-sm leading-5 text-[#82797b]">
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

          <footer className="mt-10 border-t border-[#e9e3e3] pt-5 text-xs text-[#948b8d]">
            Tattva Control Centre · Authorised access only
          </footer>
        </>
      )}
    </ControlWorkspace>
  );
}
