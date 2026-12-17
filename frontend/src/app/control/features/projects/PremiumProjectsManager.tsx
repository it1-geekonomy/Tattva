"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Eye, FolderKanban, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import {
  CmsCollectionHeader,
  EmptyListState,
  ListControlsRow,
  ListFilterBar,
  ListModeToggle,
  PaginationFooter,
  parsePaginatedPayload,
  StatusAlerts,
  StatusBadge,
  useCmsRouteParams,
  useDebouncedValue,
  type ContentStatus,
} from "../../components/CmsCollectionShell";
import { ImageUploadField } from "../../components/ImageUploadField";
import { MultiImageUploadField } from "../../components/MultiImageUploadField";
import { adminApi, isRecord } from "../../lib/admin-api";

const PREMIUM_CATEGORIES = [
  "Residential",
  "Commercial",
  "Architectural",
] as const;

type PremiumProject = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  area: string;
  year: string;
  location: string;
  service: string;
  cardImageUrl: string | null;
  heroImages: string[];
  galleryImages: string[];
  paragraphs: string[];
  showOnHome: boolean;
  displayOrder: number;
  status: ContentStatus;
};

type PremiumProjectForm = {
  title: string;
  slug: string;
  category: string;
  description: string;
  area: string;
  year: string;
  location: string;
  service: string;
  paragraphs: string;
  showOnHome: boolean;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: PremiumProjectForm = {
  title: "",
  slug: "",
  category: "Residential",
  description: "",
  area: "",
  year: "",
  location: "",
  service: "",
  paragraphs: "",
  showOnHome: false,
  displayOrder: "1",
  status: "draft",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function strArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function mapPremiumProject(entry: Record<string, unknown>): PremiumProject {
  return {
    id: str(entry.id),
    title: str(entry.title),
    slug: str(entry.slug),
    category: str(entry.category) || "Residential",
    description: str(entry.description),
    area: str(entry.area),
    year: str(entry.year),
    location: str(entry.location),
    service: str(entry.service),
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    heroImages: strArray(entry.heroImages),
    galleryImages: strArray(entry.galleryImages),
    paragraphs: strArray(entry.paragraphs),
    showOnHome: entry.showOnHome === true,
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

function toForm(item: PremiumProject): PremiumProjectForm {
  return {
    title: item.title,
    slug: item.slug,
    category: item.category,
    description: item.description,
    area: item.area,
    year: item.year,
    location: item.location,
    service: item.service,
    paragraphs: item.paragraphs.join("\n\n"),
    showOnHome: item.showOnHome,
    displayOrder: String(item.displayOrder),
    status: item.status,
  };
}

export function PremiumProjectsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <PremiumProjectsContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function PremiumProjectsContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [projects, setProjects] = useState<PremiumProject[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<PremiumProject | null>(null);
  const [previewItem, setPreviewItem] = useState<PremiumProject | null>(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<PremiumProjectForm>(emptyForm);

  const [cardImage, setCardImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [existingHeroImages, setExistingHeroImages] = useState<string[]>([]);
  const [newHeroFiles, setNewHeroFiles] = useState<File[]>([]);
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>(
    [],
  );
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const resetFiles = useCallback((item?: PremiumProject | null) => {
    setCardImage(null);
    setRemoveCardImage(false);
    setExistingHeroImages(item?.heroImages ?? []);
    setNewHeroFiles([]);
    setExistingGalleryImages(item?.galleryImages ?? []);
    setNewGalleryFiles([]);
  }, []);

  const fetchProjects = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active" && statusFilter) {
      query.set("status", statusFilter);
    }
    const path =
      listMode === "trash"
        ? `/premium-projects/deleted?${query.toString()}`
        : `/premium-projects?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "premium projects",
      mapPremiumProject,
    );
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchProjects();
      setProjects(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load premium projects.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchProjects]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setIsSlugManual(false);
      setForm({ ...emptyForm, displayOrder: String(total + 1) });
      resetFiles(null);
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      let cancelled = false;
      void adminApi(`/premium-projects/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapPremiumProject(res.data);
            setEditingItem(loaded);
            setIsSlugManual(true);
            setForm(toForm(loaded));
            resetFiles(loaded);
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load premium project.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, editId, editingItem, resetFiles, total]);

  function openCreateForm() {
    setEditingItem(null);
    setIsSlugManual(false);
    setForm({ ...emptyForm, displayOrder: String(total + 1) });
    resetFiles(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: PremiumProject) {
    setEditingItem(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  async function openPreview(id: string) {
    try {
      const res = await adminApi(`/premium-projects/${encodeURIComponent(id)}`);
      if (isRecord(res) && isRecord(res.data)) {
        setPreviewItem(mapPremiumProject(res.data));
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load premium project.",
      );
    }
  }

  function closeForm() {
    setEditingItem(null);
    resetFiles(null);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const body = new FormData();
    body.set("title", form.title.trim());
    if (form.slug.trim()) body.set("slug", form.slug.trim());
    body.set("category", form.category.trim());
    body.set("description", form.description.trim());
    body.set("showOnHome", String(form.showOnHome));
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    body.set("status", form.status);

    const optional = [
      ["area", form.area],
      ["year", form.year],
      ["location", form.location],
      ["service", form.service],
    ] as const;
    for (const [key, val] of optional) {
      if (val.trim() || editingItem) body.set(key, val.trim());
    }

    const paragraphs = form.paragraphs
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    body.set("paragraphs", JSON.stringify(paragraphs));

    if (cardImage) body.set("cardImage", cardImage);
    if (editingItem) {
      body.set("existingHeroImages", JSON.stringify(existingHeroImages));
      body.set("existingGalleryImages", JSON.stringify(existingGalleryImages));
    }
    newHeroFiles.forEach((file) => body.append("heroImages", file));
    newGalleryFiles.forEach((file) => body.append("galleryImages", file));

    try {
      if (editingItem) {
        await adminApi(`/premium-projects/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Premium project updated successfully.");
      } else {
        await adminApi("/premium-projects", { method: "POST", body });
        setSuccessMessage("Premium project created successfully.");
      }
      closeForm();
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save premium project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: PremiumProject) {
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/premium-projects/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Premium project moved to Trash.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete premium project.",
      );
    }
  }

  async function handleRestore(item: PremiumProject) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/premium-projects/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Premium project restored successfully.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore premium project.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add project"
        description="Manage Our Work and Homepage projects shown on the Premium website."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Our Work"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Premium projects list view"
            listMode={listMode}
            onChange={(mode) => {
              setPage(1);
              setQueryParams({
                mode: mode === "trash" ? "trash" : null,
                action: null,
                id: null,
              });
            }}
          />
          <ListFilterBar
            onSearchChange={(value) => {
              setSearchQuery(value);
              setPage(1);
            }}
            onStatusChange={
              listMode === "active"
                ? (value) => {
                    setStatusFilter(value);
                    setPage(1);
                  }
                : undefined
            }
            search={searchQuery}
            searchPlaceholder="Search our work..."
            status={statusFilter}
          />
        </ListControlsRow>
      ) : null}

      <StatusAlerts
        errorMessage={errorMessage}
        successMessage={successMessage}
      />

      {isFormOpen ? (
        <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#292526]">
                {editingItem ? "Edit premium project" : "Create premium project"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure project details, homepage visibility, hero images, and
                gallery.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {editingItem ? (
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] px-3 py-1.5 text-xs font-semibold text-[#554d4f] hover:border-[#c9a0aa] hover:text-[#921f40]"
                  onClick={() => setPreviewItem(editingItem)}
                  type="button"
                >
                  <Eye className="size-3.5" />
                  Preview
                </button>
              ) : null}
              <button
                aria-label="Close form"
                className="grid size-9 shrink-0 place-items-center rounded-md text-[#8b8285] hover:bg-[#f8f5f5]"
                onClick={closeForm}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>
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
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setForm((c) => ({
                    ...c,
                    title: nextTitle,
                    slug:
                      !editingItem && !isSlugManual
                        ? slugify(nextTitle)
                        : c.slug,
                  }));
                }}
                required
                value={form.title}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              URL slug
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) => {
                  setIsSlugManual(e.target.value.trim().length > 0);
                  setForm((c) => ({ ...c, slug: e.target.value }));
                }}
                placeholder="auto-generated-from-title"
                value={form.slug}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Category
              <ControlSelect
                ariaLabel="Category"
                className="mt-2"
                onChange={(nextValue) =>
                  setForm((c) => ({ ...c, category: nextValue }))
                }
                options={PREMIUM_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: cat,
                }))}
                value={form.category}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Service type (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, service: e.target.value }))
                }
                placeholder="e.g. Interior Design"
                value={form.service}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Location (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, location: e.target.value }))
                }
                placeholder="e.g. Bengaluru, India"
                value={form.location}
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm font-medium text-[#383234]">
                Area (optional)
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, area: e.target.value }))
                  }
                  placeholder="e.g. 6,500 sq. ft."
                  value={form.area}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Year (optional)
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                  maxLength={20}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, year: e.target.value }))
                  }
                  placeholder="e.g. 2025"
                  value={form.year}
                />
              </label>
            </div>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Short description
              <textarea
                className="mt-2 min-h-20 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, description: e.target.value }))
                }
                required
                value={form.description}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Detail story paragraphs (separate paragraphs with a blank line)
              <textarea
                className="mt-2 min-h-32 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, paragraphs: e.target.value }))
                }
                value={form.paragraphs}
              />
            </label>

            <ImageUploadField
              className="sm:col-span-2"
              existingUrl={editingItem?.cardImageUrl ?? null}
              file={cardImage}
              isRemoved={removeCardImage}
              label="Card image"
              onFileChange={setCardImage}
              onRemoveExistingChange={setRemoveCardImage}
              required={!editingItem || removeCardImage}
            />

            <MultiImageUploadField
              className="sm:col-span-2"
              existingUrls={existingHeroImages}
              files={newHeroFiles}
              label="Detail hero images (up to 4)"
              maxFiles={4}
              onExistingUrlsChange={setExistingHeroImages}
              onFilesChange={setNewHeroFiles}
            />

            <MultiImageUploadField
              className="sm:col-span-2"
              existingUrls={existingGalleryImages}
              files={newGalleryFiles}
              label="Detail gallery images (up to 12)"
              maxFiles={12}
              onExistingUrlsChange={setExistingGalleryImages}
              onFilesChange={setNewGalleryFiles}
            />

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#383234] sm:col-span-2">
              <input
                checked={form.showOnHome}
                onChange={(e) =>
                  setForm((c) => ({ ...c, showOnHome: e.target.checked }))
                }
                type="checkbox"
              />
              Show on Premium homepage (Our Projects section)
            </label>

            <label className="text-sm font-medium text-[#383234]">
              Display order
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                min={1}
                onChange={(e) =>
                  setForm((c) => ({ ...c, displayOrder: e.target.value }))
                }
                required
                type="number"
                value={form.displayOrder}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Status
              <ControlSelect
                ariaLabel="Status"
                className="mt-2"
                onChange={(nextValue) =>
                  setForm((c) => ({
                    ...c,
                    status: nextValue as ContentStatus,
                  }))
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
                className="rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8f1f3e] disabled:opacity-60"
                disabled={isSaving}
                type="submit"
              >
                {isSaving
                  ? "Saving..."
                  : editingItem
                    ? "Save changes"
                    : "Create project"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Our Work"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}project
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <FolderKanban className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading projects...
            </p>
          ) : projects.length === 0 ? (
            <EmptyListState
              icon={<FolderKanban className="size-8" />}
              message={
                listMode === "trash" ? "Trash is empty" : "No projects found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {projects.map((item) => (
                  <article className="space-y-3 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-[#332e30]">
                          {item.title}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={item.status} />
                          <span>{item.category}</span>
                          <span>· {item.showOnHome ? "On Home" : "Hidden on Home"}</span>
                          <span>· Order {item.displayOrder}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.title}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                            disabled={restoringId === item.id}
                            onClick={() => void handleRestore(item)}
                            type="button"
                          >
                            <RotateCcw className="size-4" />
                            Restore
                          </button>
                        ) : (
                          <>
                            <button
                              aria-label={`Preview ${item.title}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => void openPreview(item.id)}
                              type="button"
                            >
                              <Eye className="size-4" />
                            </button>
                            <button
                              aria-label={`Edit ${item.title}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.title} to Trash`}
                              className="grid size-9 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                              onClick={() => void handleDelete(item)}
                              type="button"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full table-fixed text-left">
                  <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                    <tr>
                      <th className="w-[30%] px-4 py-3" scope="col">
                        Title
                      </th>
                      <th
                        className="hidden w-[18%] px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Category
                      </th>
                      <th
                        className="hidden w-[14%] px-4 py-3 md:table-cell"
                        scope="col"
                      >
                        Homepage
                      </th>
                      <th className="w-[14%] px-3 py-3" scope="col">
                        Status
                      </th>
                      <th
                        className="hidden w-[10%] px-3 py-3 sm:table-cell"
                        scope="col"
                      >
                        Order
                      </th>
                      <th className="w-[14%] px-4 py-3 text-right" scope="col">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb] text-sm">
                    {projects.map((item) => (
                      <tr className="align-middle" key={item.id}>
                        <th
                          className="break-words px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.title}
                        </th>
                        <td className="hidden px-4 py-4 text-[#554d4f] sm:table-cell">
                          {item.category}
                        </td>
                        <td className="hidden px-4 py-4 text-[#716a6c] md:table-cell">
                          {item.showOnHome ? "Yes" : "No"}
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="hidden px-3 py-4 text-[#716a6c] sm:table-cell">
                          {item.displayOrder}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.title}`}
                                className="grid size-8 place-items-center rounded-md text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                disabled={restoringId === item.id}
                                onClick={() => void handleRestore(item)}
                                title="Restore"
                                type="button"
                              >
                                <RotateCcw className="size-4" />
                              </button>
                            ) : (
                              <>
                                <button
                                  aria-label={`Preview ${item.title}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => void openPreview(item.id)}
                                  title="Preview"
                                  type="button"
                                >
                                  <Eye className="size-4" />
                                </button>
                                <button
                                  aria-label={`Edit ${item.title}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.title} to Trash`}
                                  className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                                  onClick={() => void handleDelete(item)}
                                  title="Move to Trash"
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
              <PaginationFooter
                isLoading={isLoading}
                onPageChange={setPage}
                page={page}
                totalPages={totalPages}
              />
            </>
          )}
        </section>
      )}

      {previewItem ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#ece6e6] bg-white px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ac2a4e]">
                  Premium project preview
                </p>
                <h3 className="text-lg font-semibold text-[#292526]">
                  {previewItem.title}
                </h3>
              </div>
              <button
                aria-label="Close preview"
                className="grid size-9 place-items-center rounded-md text-[#716a6c] hover:bg-[#f8f5f5]"
                onClick={() => setPreviewItem(null)}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-8 bg-white p-6 sm:p-8">
              <div className="grid gap-6 border-b border-[#DEDAD1] pb-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                    {previewItem.category}
                  </p>
                  <h4 className="mt-2 text-2xl font-semibold text-[#292725] sm:text-3xl">
                    {previewItem.title}
                  </h4>
                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#716a6c]">
                    {previewItem.location ? (
                      <span>Location: {previewItem.location}</span>
                    ) : null}
                    {previewItem.area ? (
                      <span>Area: {previewItem.area}</span>
                    ) : null}
                    {previewItem.year ? (
                      <span>Year: {previewItem.year}</span>
                    ) : null}
                    {previewItem.service ? (
                      <span>Service: {previewItem.service}</span>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm leading-6 text-[#494949]">
                  {previewItem.description}
                </p>
              </div>

              {previewItem.heroImages.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {previewItem.heroImages.map((url, idx) => (
                    <img
                      alt={`${previewItem.title} hero ${idx + 1}`}
                      className="aspect-[16/10] w-full object-cover"
                      key={url}
                      src={url}
                    />
                  ))}
                </div>
              ) : previewItem.cardImageUrl ? (
                <img
                  alt={previewItem.title}
                  className="aspect-[16/9] w-full object-cover"
                  src={previewItem.cardImageUrl}
                />
              ) : null}

              {previewItem.paragraphs.length > 0 ? (
                <div className="space-y-4">
                  {previewItem.paragraphs.map((p, idx) => (
                    <p
                      className="text-sm leading-6 text-[#494949]"
                      key={idx}
                    >
                      {p}
                    </p>
                  ))}
                </div>
              ) : null}

              {previewItem.galleryImages.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  {previewItem.galleryImages.map((url, idx) => (
                    <img
                      alt={`${previewItem.title} gallery ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                      key={url}
                      src={url}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
