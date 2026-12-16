"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Trash2, X } from "lucide-react";
import { isRecord } from "../lib/admin-api";

export type ContentStatus = "draft" | "published" | "archived";
export type ListMode = "active" | "trash";

export function useCmsRouteParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const rawAction = searchParams.get("action");
  const action: "create" | "edit" | null =
    rawAction === "create" || rawAction === "edit" ? rawAction : null;
  const editId = searchParams.get("id");
  const tab = searchParams.get("tab");
  const listMode: ListMode =
    searchParams.get("mode") === "trash" ? "trash" : "active";

  const setQueryParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  return { action, editId, tab, listMode, setQueryParams };
}

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
};

export function parsePaginatedPayload<T>(
  payload: unknown,
  resourceLabel: string,
  mapEntry: (entry: Record<string, unknown>) => T,
): PaginatedResult<T> {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error(`The ${resourceLabel} API returned an unexpected response.`);
  }

  const meta = isRecord(payload.meta) ? payload.meta : {};
  const total =
    typeof meta.total === "number" ? meta.total : payload.data.length;
  const page = typeof meta.page === "number" ? meta.page : 1;
  const totalPages =
    typeof meta.totalPages === "number" && meta.totalPages > 0
      ? meta.totalPages
      : 1;

  const items = payload.data.map((entry) => {
    if (!isRecord(entry)) {
      throw new Error(
        `The ${resourceLabel} API returned an incomplete record.`,
      );
    }
    return mapEntry(entry);
  });

  return { items, total, page, totalPages };
}

type CmsCollectionHeaderProps = {
  eyebrow: string;
  eyebrowColorClass?: string;
  title: string;
  description: string;
  addLabel?: string;
  showAddButton: boolean;
  onAdd: () => void;
};

export function CmsCollectionHeader({
  eyebrow,
  eyebrowColorClass = "text-[#ac2a4e]",
  title,
  description,
  addLabel,
  showAddButton,
  onAdd,
}: CmsCollectionHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-5">
      <div>
        <p
          className={`text-xs font-semibold uppercase tracking-[0.17em] ${eyebrowColorClass}`}
        >
          {eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#777173]">{description}</p>
      </div>
      {showAddButton && addLabel ? (
        <button
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8f1f3e] sm:w-auto"
          onClick={onAdd}
          type="button"
        >
          <Plus className="size-4" />
          {addLabel}
        </button>
      ) : null}
    </header>
  );
}

type ListModeToggleProps = {
  label: string;
  listMode: ListMode;
  onChange: (mode: ListMode) => void;
};

export function ListControlsRow({
  children,
  hidden = false,
}: {
  children: ReactNode;
  hidden?: boolean;
}) {
  if (hidden) return null;

  return (
    <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {children}
    </div>
  );
}

export function ListModeToggle({
  label,
  listMode,
  onChange,
}: ListModeToggleProps) {
  return (
    <div
      aria-label={label}
      className="inline-flex self-start rounded-md border border-[#e6dfe0] bg-white p-1"
      role="group"
    >
      {(["active", "trash"] as const).map((mode) => (
        <button
          aria-pressed={listMode === mode}
          className={`inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-medium ${
            listMode === mode
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#faf8f8]"
          }`}
          key={mode}
          onClick={() => onChange(mode)}
          type="button"
        >
          {mode === "trash" ? <Trash2 className="size-4" /> : null}
          {mode === "active" ? "Active" : "Trash"}
        </button>
      ))}
    </div>
  );
}

export function StatusAlerts({
  errorMessage,
  successMessage,
}: {
  errorMessage: string;
  successMessage: string;
}) {
  return (
    <>
      {errorMessage ? (
        <p
          aria-live="polite"
          className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {successMessage ? (
        <p
          aria-live="polite"
          className="mt-5 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          {successMessage}
        </p>
      ) : null}
    </>
  );
}

export function PaginationFooter({
  page,
  totalPages,
  isLoading,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  isLoading: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ebeb] px-4 py-3 text-sm text-[#716a6c]">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <button
          className="rounded-md border border-[#e6dfe0] px-3 py-1.5 font-medium disabled:opacity-50"
          disabled={page <= 1 || isLoading}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          Previous
        </button>
        <button
          className="rounded-md border border-[#e6dfe0] px-3 py-1.5 font-medium disabled:opacity-50"
          disabled={page >= totalPages || isLoading}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, value]);

  return debounced;
}

type ListFilterBarProps = {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  status?: string;
  onStatusChange?: (value: string) => void;
  children?: ReactNode;
  hidden?: boolean;
};

export function ListFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  status,
  onStatusChange,
  children,
  hidden = false,
}: ListFilterBarProps) {
  if (hidden) return null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
      {onSearchChange !== undefined ? (
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8b8285]" />
          <input
            aria-label={searchPlaceholder}
            className="h-10 w-full rounded-md border border-[#e6dfe0] bg-white pl-9 pr-8 text-sm text-[#292526] placeholder:text-[#9c9295] focus:border-[#ac2a4e] focus:outline-none"
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            type="text"
            value={search ?? ""}
          />
          {search ? (
            <button
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-[#8b8285] hover:text-[#292526]"
              onClick={() => onSearchChange("")}
              type="button"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}

      {onStatusChange !== undefined ? (
        <select
          aria-label="Filter by status"
          className="h-10 rounded-md border border-[#e6dfe0] bg-white px-3 text-sm text-[#383234] focus:border-[#ac2a4e] focus:outline-none"
          onChange={(e) => onStatusChange(e.target.value)}
          value={status ?? ""}
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      ) : null}

      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#f8eef1] px-2 py-1 text-xs font-medium capitalize text-[#921f40]">
      {status}
    </span>
  );
}

export function EmptyListState({
  icon,
  message,
}: {
  icon: ReactNode;
  message: string;
}) {
  return (
    <div className="px-5 py-12 text-center">
      <div className="mx-auto flex justify-center text-[#b8aeb0]">{icon}</div>
      <p className="mt-3 text-sm font-medium text-[#554d4f]">{message}</p>
    </div>
  );
}
