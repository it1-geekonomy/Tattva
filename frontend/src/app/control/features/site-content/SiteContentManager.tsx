"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FolderKanban, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import { adminApi, isRecord } from "../../lib/admin-api";
import type { SiteType } from "../../lib/collections";

type Resource = "services" | "projects";
type ContentStatus = "draft" | "published" | "archived";
type ListMode = "active" | "trash";

type SiteContent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  status: ContentStatus;
  displayOrder: number;
  deletedAt: string | null;
  category?: string;
  area?: string | null;
  year?: string | null;
  location?: string | null;
  iconUrl?: string | null;
  iconAlt?: string | null;
};

type ContentForm = {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  displayOrder: string;
  status: ContentStatus;
  category: string;
  area: string;
  year: string;
  location: string;
  iconUrl: string;
  iconAlt: string;
};

const emptyForm: ContentForm = {
  slug: "",
  title: "",
  description: "",
  imageUrl: "",
  imageAlt: "",
  displayOrder: "1",
  status: "draft",
  category: "",
  area: "",
  year: "",
  location: "",
  iconUrl: "",
  iconAlt: "",
};

function parseContent(payload: unknown, resource: Resource): SiteContent[] {
  const entries = isRecord(payload) ? payload.data : undefined;
  if (!Array.isArray(entries)) {
    throw new Error(`The ${resource} API returned an unexpected response.`);
  }

  return entries.map((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== "string" ||
      typeof entry.slug !== "string" ||
      typeof entry.title !== "string" ||
      typeof entry.description !== "string" ||
      typeof entry.imageUrl !== "string" ||
      typeof entry.imageAlt !== "string" ||
      typeof entry.displayOrder !== "number" ||
      (entry.status !== "draft" &&
        entry.status !== "published" &&
        entry.status !== "archived") ||
      (typeof entry.deletedAt !== "string" && entry.deletedAt !== null)
    ) {
      throw new Error(`The ${resource} API returned an incomplete record.`);
    }

    const common: SiteContent = {
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      description: entry.description,
      imageUrl: entry.imageUrl,
      imageAlt: entry.imageAlt,
      displayOrder: entry.displayOrder,
      status: entry.status,
      deletedAt: entry.deletedAt,
    };

    if (resource === "services") {
      if (
        (typeof entry.iconUrl !== "string" && entry.iconUrl !== null) ||
        (typeof entry.iconAlt !== "string" && entry.iconAlt !== null)
      ) {
        throw new Error("The services API returned an incomplete record.");
      }
      common.iconUrl = entry.iconUrl;
      common.iconAlt = entry.iconAlt;
      return common;
    }

    if (
      typeof entry.category !== "string" ||
      (typeof entry.area !== "string" && entry.area !== null) ||
      (typeof entry.year !== "string" && entry.year !== null) ||
      (typeof entry.location !== "string" && entry.location !== null)
    ) {
      throw new Error("The projects API returned an incomplete record.");
    }
    common.category = entry.category;
    common.area = entry.area;
    common.year = entry.year;
    common.location = entry.location;
    return common;
  });
}

function formFromContent(entry: SiteContent): ContentForm {
  return {
    slug: entry.slug,
    title: entry.title,
    description: entry.description,
    imageUrl: entry.imageUrl,
    imageAlt: entry.imageAlt,
    displayOrder: String(entry.displayOrder),
    status: entry.status,
    category: entry.category ?? "",
    area: entry.area ?? "",
    year: entry.year ?? "",
    location: entry.location ?? "",
    iconUrl: entry.iconUrl ?? "",
    iconAlt: entry.iconAlt ?? "",
  };
}

export function SiteContentManager({
  resource,
  siteType,
}: {
  resource: Resource;
  siteType: SiteType;
}) {
  return (
    <ControlWorkspace>
      {() => (
        <SiteContentManagerContent resource={resource} siteType={siteType} />
      )}
    </ControlWorkspace>
  );
}

function SiteContentManagerContent({
  resource,
  siteType,
}: {
  resource: Resource;
  siteType: SiteType;
}) {
  const confirm = useConfirm();
  const pageTitle = resource === "services" ? "Services" : "Projects";
  const [entries, setEntries] = useState<SiteContent[]>([]);
  const [listMode, setListMode] = useState<ListMode>("active");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SiteContent | null>(null);
  const [form, setForm] = useState<ContentForm>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchEntries = useCallback(async () => {
    const path = `/cms/${siteType}/${resource}${listMode === "trash" ? "/deleted" : ""}?page=1&limit=10`;
    return parseContent(await adminApi(path), resource);
  }, [listMode, resource, siteType]);

  useEffect(() => {
    let active = true;
    void fetchEntries()
      .then((loaded) => {
        if (active) {
          setEntries(loaded);
          setErrorMessage("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : `Could not load ${pageTitle.toLowerCase()}.`,
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchEntries, pageTitle]);

  async function refreshEntries() {
    setIsLoading(true);
    try {
      setEntries(await fetchEntries());
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Could not load ${pageTitle.toLowerCase()}.`,
      );
    } finally {
      setIsLoading(false);
    }
  }

  function openCreateForm() {
    setEditingEntry(null);
    setForm({ ...emptyForm });
    setIsFormOpen(true);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function openEditForm(entry: SiteContent) {
    setEditingEntry(entry);
    setForm(formFromContent(entry));
    setIsFormOpen(true);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingEntry(null);
  }

  function updateField<K extends keyof ContentForm>(
    key: K,
    value: ContentForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const shared = {
      slug: form.slug.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      imageAlt: form.imageAlt.trim(),
      displayOrder: Number(form.displayOrder),
      status: form.status,
    };
    const body =
      resource === "services"
        ? {
            ...shared,
            iconUrl: form.iconUrl.trim() || undefined,
            iconAlt: form.iconAlt.trim() || undefined,
          }
        : {
            ...shared,
            category: form.category.trim(),
            area: form.area.trim() || undefined,
            year: form.year.trim() || undefined,
            location: form.location.trim() || undefined,
          };

    try {
      await adminApi(
        editingEntry
          ? `/cms/${siteType}/${resource}/${encodeURIComponent(editingEntry.id)}`
          : `/cms/${siteType}/${resource}`,
        {
          method: editingEntry ? "PATCH" : "POST",
          body: JSON.stringify(body),
        },
      );
      setSuccessMessage(
        `${pageTitle.slice(0, -1)} ${editingEntry ? "updated" : "created"} successfully.`,
      );
      closeForm();
      await refreshEntries();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Could not save this ${pageTitle.toLowerCase().slice(0, -1)}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteEntry(entry: SiteContent) {
    if (!(await confirm(`Move “${entry.title}” to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/cms/${siteType}/${resource}/${encodeURIComponent(entry.id)}`,
        { method: "DELETE" },
      );
      setSuccessMessage(`${pageTitle.slice(0, -1)} moved to Trash.`);
      await refreshEntries();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Could not delete this ${pageTitle.toLowerCase().slice(0, -1)}.`,
      );
    }
  }

  async function restoreEntry(entry: SiteContent) {
    setRestoringId(entry.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/cms/${siteType}/${resource}/${encodeURIComponent(entry.id)}/restore`,
        { method: "PATCH" },
      );
      setSuccessMessage(`${pageTitle.slice(0, -1)} restored successfully.`);
      await refreshEntries();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : `Could not restore this ${pageTitle.toLowerCase().slice(0, -1)}.`,
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
          {siteType} website
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3 sm:mt-2">
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            {pageTitle}
          </h1>
          {listMode === "active" && !isFormOpen ? (
            <button
              className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="size-4" />
              Add {pageTitle.slice(0, -1).toLowerCase()}
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Manage {pageTitle.toLowerCase()} shown on the {siteType} website.
        </p>
      </header>

      <div
        aria-label={`${pageTitle} list view`}
        className={
          isFormOpen
            ? "hidden"
            : "mt-6 inline-flex rounded-md border border-[#e6dfe0] bg-white p-1"
        }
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
            onClick={() => {
              setListMode(mode);
              setIsLoading(true);
              setIsFormOpen(false);
            }}
            type="button"
          >
            {mode === "trash" ? <Trash2 className="size-4" /> : null}
            {mode === "active" ? "Active" : "Trash"}
          </button>
        ))}
      </div>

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

      {isFormOpen ? (
        <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#292526]">
                {editingEntry
                  ? `Edit ${pageTitle.slice(0, -1).toLowerCase()}`
                  : `Create ${pageTitle.slice(0, -1).toLowerCase()}`}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Website scope is set automatically from this page.
              </p>
            </div>
            <button
              aria-label="Close form"
              className="grid size-9 shrink-0 place-items-center rounded-md text-[#8b8285] hover:bg-[#f8f5f5]"
              onClick={closeForm}
              type="button"
            >
              <X className="size-4" />
            </button>
          </div>

          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={handleSubmit}
          >
            <label className="text-sm font-medium text-[#383234]">
              Title
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(event) => updateField("title", event.target.value)}
                required
                value={form.title}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              URL slug
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(event) => updateField("slug", event.target.value)}
                required
                value={form.slug}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Description
              <textarea
                className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm"
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                required
                value={form.description}
              />
            </label>
            {resource === "projects" ? (
              <>
                <label className="text-sm font-medium text-[#383234]">
                  Category
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={100}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                    required
                    value={form.category}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Location
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={255}
                    onChange={(event) =>
                      updateField("location", event.target.value)
                    }
                    value={form.location}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Area
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={100}
                    onChange={(event) =>
                      updateField("area", event.target.value)
                    }
                    value={form.area}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Year
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={10}
                    onChange={(event) =>
                      updateField("year", event.target.value)
                    }
                    value={form.year}
                  />
                </label>
              </>
            ) : (
              <>
                <label className="text-sm font-medium text-[#383234]">
                  Icon URL (optional)
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={2048}
                    onChange={(event) =>
                      updateField("iconUrl", event.target.value)
                    }
                    value={form.iconUrl}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Icon alt text (optional)
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={255}
                    onChange={(event) =>
                      updateField("iconAlt", event.target.value)
                    }
                    value={form.iconAlt}
                  />
                </label>
              </>
            )}
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Image URL
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={2048}
                onChange={(event) =>
                  updateField("imageUrl", event.target.value)
                }
                required
                value={form.imageUrl}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Image alt text
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(event) =>
                  updateField("imageAlt", event.target.value)
                }
                required
                value={form.imageAlt}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Display order
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                min={1}
                onChange={(event) =>
                  updateField("displayOrder", event.target.value)
                }
                required
                type="number"
                value={form.displayOrder}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Status
              <ControlSelect
                ariaLabel="Status"
                className="mt-2"
                onChange={(nextValue) =>
                  updateField("status", nextValue as ContentStatus)
                }
                options={CONTENT_STATUS_OPTIONS}
                value={form.status}
              />
            </label>
            <div className="flex flex-wrap items-center justify-end gap-2.5 sm:col-span-2">
              <button
                className="rounded-md border border-[#e6dfe0] px-4 py-2 text-sm font-medium"
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                disabled={isSaving}
                type="submit"
              >
                {isSaving
                  ? "Saving..."
                  : editingEntry
                    ? "Save changes"
                    : "Create"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section
        className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white"
        hidden={isFormOpen}
      >
        <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#332e30]">
              {listMode === "trash" ? "Trash" : pageTitle}
            </h2>
            <p className="mt-1 text-xs text-[#8b8285]">
              {entries.length} {listMode === "trash" ? "deleted " : ""}
              {pageTitle.toLowerCase()}
            </p>
          </div>
          <FolderKanban className="size-5 text-[#8b8285]" />
        </div>
        {isLoading ? (
          <p
            className="px-5 py-10 text-center text-sm text-[#777173]"
            role="status"
          >
            Loading {pageTitle.toLowerCase()}...
          </p>
        ) : entries.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FolderKanban className="mx-auto size-8 text-[#b8aeb0]" />
            <p className="mt-3 text-sm font-medium text-[#554d4f]">
              {listMode === "trash"
                ? "Trash is empty"
                : `No ${pageTitle.toLowerCase()} found`}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#f0ebeb] xl:hidden">
              {entries.map((entry) => (
                <article
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                  key={entry.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-[#332e30]">
                      {entry.title}
                    </p>
                    <p className="mt-1 break-all text-xs text-[#82797b]">
                      /{entry.slug}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[#716a6c]">
                      {entry.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#82797b]">
                      <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 font-medium capitalize text-[#921f40]">
                        {entry.status}
                      </span>
                      <span>Order {entry.displayOrder}</span>
                      {entry.category ? <span>{entry.category}</span> : null}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-[#f5f1f1] pt-2 sm:border-0 sm:pt-0">
                    {listMode === "trash" ? (
                      <button
                        aria-label={`Restore ${entry.title}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                        disabled={restoringId === entry.id}
                        onClick={() => void restoreEntry(entry)}
                        type="button"
                      >
                        <RotateCcw className="size-4" />
                        {restoringId === entry.id ? "Restoring..." : "Restore"}
                      </button>
                    ) : (
                      <>
                        <button
                          aria-label={`Edit ${entry.title}`}
                          className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                          onClick={() => openEditForm(entry)}
                          type="button"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          aria-label={`Move ${entry.title} to Trash`}
                          className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                          onClick={() => void deleteEntry(entry)}
                          type="button"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#f8eef1] text-xs uppercase tracking-wide text-[#921f40]">
                  <tr>
                    <th className="w-[22%] px-5 py-3 font-semibold">Title</th>
                    <th className="w-[32%] px-5 py-3 font-semibold">
                      Description
                    </th>
                    <th className="w-[18%] px-5 py-3 font-semibold">
                      {resource === "projects" ? "Category" : "Icon"}
                    </th>
                    <th className="w-[10%] px-5 py-3 font-semibold">Status</th>
                    <th className="w-[8%] px-5 py-3 font-semibold">Order</th>
                    <th className="w-[10%] px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebeb]">
                  {entries.map((entry) => (
                    <tr className="text-[#554d4f]" key={entry.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#332e30]">
                          {entry.title}
                        </p>
                        <p className="mt-1 break-all text-xs text-[#82797b]">
                          /{entry.slug}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="line-clamp-2">{entry.description}</p>
                      </td>
                      <td className="px-5 py-4 text-[#82797b]">
                        {resource === "projects"
                          ? [
                              entry.category,
                              entry.location,
                              entry.area,
                              entry.year,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "—"
                          : entry.iconAlt || (entry.iconUrl ? "Icon set" : "—")}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 text-xs font-medium capitalize text-[#921f40]">
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">{entry.displayOrder}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          {listMode === "trash" ? (
                            <button
                              aria-label={`Restore ${entry.title}`}
                              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                              disabled={restoringId === entry.id}
                              onClick={() => void restoreEntry(entry)}
                              type="button"
                            >
                              <RotateCcw className="size-4" />
                              {restoringId === entry.id
                                ? "Restoring..."
                                : "Restore"}
                            </button>
                          ) : (
                            <>
                              <button
                                aria-label={`Edit ${entry.title}`}
                                className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                onClick={() => openEditForm(entry)}
                                type="button"
                              >
                                <Pencil className="size-4" />
                              </button>
                              <button
                                aria-label={`Move ${entry.title} to Trash`}
                                className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                                onClick={() => void deleteEntry(entry)}
                                type="button"
                              >
                                <Trash2 className="size-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}
