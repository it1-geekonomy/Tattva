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

type FeaturedProject = {
  id: string;
  title: string;
  slug: string;
  location: string;
  cardImageUrl: string | null;
  overviewHeading: string;
  overview: string;
  projectType: string;
  builtUpArea: string;
  year: string;
  scope: string;
  mainImageUrl: string | null;
  galleryImages: string[];
  philosophyEyebrow: string;
  philosophyHeading: string;
  philosophyBody: string[];
  displayOrder: number;
  status: ContentStatus;
};

type FeaturedProjectForm = {
  title: string;
  slug: string;
  location: string;
  overviewHeading: string;
  overview: string;
  projectType: string;
  builtUpArea: string;
  year: string;
  scope: string;
  philosophyEyebrow: string;
  philosophyHeading: string;
  philosophyBody: string;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: FeaturedProjectForm = {
  title: "",
  slug: "",
  location: "",
  overviewHeading: "Project Overview",
  overview: "",
  projectType: "",
  builtUpArea: "",
  year: "",
  scope: "",
  philosophyEyebrow: "Design Philosophy",
  philosophyHeading: "",
  philosophyBody: "",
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

function mapFeaturedProject(entry: Record<string, unknown>): FeaturedProject {
  return {
    id: str(entry.id),
    title: str(entry.title),
    slug: str(entry.slug),
    location: str(entry.location),
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    overviewHeading: str(entry.overviewHeading),
    overview: str(entry.overview),
    projectType: str(entry.projectType),
    builtUpArea: str(entry.builtUpArea),
    year: str(entry.year),
    scope: str(entry.scope),
    mainImageUrl:
      typeof entry.mainImageUrl === "string" ? entry.mainImageUrl : null,
    galleryImages: strArray(entry.galleryImages),
    philosophyEyebrow: str(entry.philosophyEyebrow),
    philosophyHeading: str(entry.philosophyHeading),
    philosophyBody: strArray(entry.philosophyBody),
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

function toForm(item: FeaturedProject): FeaturedProjectForm {
  return {
    title: item.title,
    slug: item.slug,
    location: item.location,
    overviewHeading: item.overviewHeading || "Project Overview",
    overview: item.overview,
    projectType: item.projectType,
    builtUpArea: item.builtUpArea,
    year: item.year,
    scope: item.scope,
    philosophyEyebrow: item.philosophyEyebrow || "Design Philosophy",
    philosophyHeading: item.philosophyHeading,
    philosophyBody: item.philosophyBody.join("\n\n"),
    displayOrder: String(item.displayOrder),
    status: item.status,
  };
}

export function FeaturedProjectsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <FeaturedProjectsContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function FeaturedProjectsContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [projects, setProjects] = useState<FeaturedProject[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<FeaturedProject | null>(null);
  const [previewItem, setPreviewItem] = useState<FeaturedProject | null>(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<FeaturedProjectForm>(emptyForm);

  const [cardImage, setCardImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [removeMainImage, setRemoveMainImage] = useState(false);
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>(
    [],
  );
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const resetFiles = useCallback((item?: FeaturedProject | null) => {
    setCardImage(null);
    setRemoveCardImage(false);
    setMainImage(null);
    setRemoveMainImage(false);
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
        ? `/featured-projects/deleted?${query.toString()}`
        : `/featured-projects?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "featured projects",
      mapFeaturedProject,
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
          : "Could not load featured projects.",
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
      void adminApi(`/featured-projects/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapFeaturedProject(res.data);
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
              : "Could not load featured project.",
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

  function openEditForm(item: FeaturedProject) {
    setEditingItem(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  async function openPreview(id: string) {
    try {
      const res = await adminApi(
        `/featured-projects/${encodeURIComponent(id)}`,
      );
      if (isRecord(res) && isRecord(res.data)) {
        setPreviewItem(mapFeaturedProject(res.data));
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load featured project.",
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
    body.set("location", form.location.trim());
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    body.set("status", form.status);

    const optional = [
      ["overviewHeading", form.overviewHeading],
      ["overview", form.overview],
      ["projectType", form.projectType],
      ["builtUpArea", form.builtUpArea],
      ["year", form.year],
      ["scope", form.scope],
      ["philosophyEyebrow", form.philosophyEyebrow],
      ["philosophyHeading", form.philosophyHeading],
    ] as const;
    for (const [key, val] of optional) {
      if (val.trim() || editingItem) body.set(key, val.trim());
    }

    body.set(
      "philosophyBody",
      JSON.stringify(
        form.philosophyBody
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      ),
    );

    if (cardImage) body.set("cardImage", cardImage);
    if (mainImage) {
      body.set("mainImage", mainImage);
    } else if (editingItem && removeMainImage) {
      body.set("removeMainImage", "true");
    }
    if (editingItem) {
      body.set("existingGalleryImages", JSON.stringify(existingGalleryImages));
    }
    newGalleryFiles.forEach((file) => body.append("galleryImages", file));

    try {
      if (editingItem) {
        await adminApi(`/featured-projects/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Featured project updated successfully.");
      } else {
        await adminApi("/featured-projects", { method: "POST", body });
        setSuccessMessage("Featured project created successfully.");
      }
      closeForm();
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save featured project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: FeaturedProject) {
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/featured-projects/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Featured project moved to Trash.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete featured project.",
      );
    }
  }

  async function handleRestore(item: FeaturedProject) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/featured-projects/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Featured project restored successfully.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore featured project.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add featured project"
        description="Manage featured projects and case studies shown on /featured-projects."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Featured Projects"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Featured projects list view"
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
            searchPlaceholder="Search featured projects..."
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
                {editingItem
                  ? "Edit featured project"
                  : "Create featured project"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure card details, overview stats, gallery, and design
                philosophy.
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
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Location
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, location: e.target.value }))
                }
                placeholder="e.g. Bengaluru, Karnataka"
                required
                value={form.location}
              />
            </label>

            <ImageUploadField
              existingUrl={editingItem?.cardImageUrl ?? null}
              file={cardImage}
              isRemoved={removeCardImage}
              label="Card image"
              onFileChange={setCardImage}
              onRemoveExistingChange={setRemoveCardImage}
              required={!editingItem || removeCardImage}
            />
            <ImageUploadField
              existingUrl={editingItem?.mainImageUrl ?? null}
              file={mainImage}
              isRemoved={removeMainImage}
              label="Main detail image (optional)"
              onFileChange={setMainImage}
              onRemoveExistingChange={setRemoveMainImage}
            />

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#921f40] sm:col-span-2">
                Project Overview & Stats
              </p>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Overview heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, overviewHeading: e.target.value }))
                  }
                  value={form.overviewHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Overview description
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, overview: e.target.value }))
                  }
                  value={form.overview}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Project Type
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, projectType: e.target.value }))
                  }
                  placeholder="e.g. Residential"
                  value={form.projectType}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Built-up Area
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, builtUpArea: e.target.value }))
                  }
                  placeholder="e.g. 3,200 sq. ft."
                  value={form.builtUpArea}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Year
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={20}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, year: e.target.value }))
                  }
                  placeholder="e.g. 2024"
                  value={form.year}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Scope
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={150}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, scope: e.target.value }))
                  }
                  placeholder="e.g. Design & Build"
                  value={form.scope}
                />
              </label>
            </div>

            <MultiImageUploadField
              className="sm:col-span-2"
              existingUrls={existingGalleryImages}
              files={newGalleryFiles}
              label="Detail gallery images (up to 8)"
              maxFiles={8}
              onExistingUrlsChange={setExistingGalleryImages}
              onFilesChange={setNewGalleryFiles}
            />

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#921f40] sm:col-span-2">
                Design Philosophy section
              </p>
              <label className="text-sm font-medium text-[#383234]">
                Eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      philosophyEyebrow: e.target.value,
                    }))
                  }
                  value={form.philosophyEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      philosophyHeading: e.target.value,
                    }))
                  }
                  placeholder="e.g. Thoughtfully Designed. Beautifully Delivered."
                  value={form.philosophyHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Philosophy body paragraphs (blank line between)
                <textarea
                  className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, philosophyBody: e.target.value }))
                  }
                  value={form.philosophyBody}
                />
              </label>
            </div>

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
                    : "Create featured project"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Featured Projects"}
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
              Loading featured projects...
            </p>
          ) : projects.length === 0 ? (
            <EmptyListState
              icon={<FolderKanban className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No featured projects found"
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
                          {item.location ? <span>{item.location}</span> : null}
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
                      <th className="w-[34%] px-4 py-3" scope="col">
                        Title
                      </th>
                      <th
                        className="hidden w-[28%] px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Location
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
                        <td className="hidden break-words px-4 py-4 text-[#554d4f] sm:table-cell">
                          {item.location}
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
                  Featured project preview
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
              <section className="grid gap-6 border-b border-[#DEDAD1] pb-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                    {previewItem.overviewHeading || "Project Overview"}
                  </p>
                  <h4 className="mt-2 text-2xl font-semibold text-[#292725] sm:text-3xl">
                    {previewItem.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#716a6c]">
                    {previewItem.location}
                  </p>
                </div>
                <p className="text-sm leading-6 text-[#494949]">
                  {previewItem.overview || "—"}
                </p>
              </section>

              <section className="grid grid-cols-2 gap-4 border-b border-[#DEDAD1] pb-6 sm:grid-cols-4">
                {[
                  ["Project Type", previewItem.projectType],
                  ["Built-up Area", previewItem.builtUpArea],
                  ["Year", previewItem.year],
                  ["Scope", previewItem.scope],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-xs uppercase tracking-wide text-[#716a6c]">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#292725]">
                      {val || "—"}
                    </p>
                  </div>
                ))}
              </section>

              {previewItem.mainImageUrl ||
              previewItem.cardImageUrl ||
              previewItem.galleryImages.length > 0 ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  {previewItem.mainImageUrl || previewItem.cardImageUrl ? (
                    <img
                      alt={previewItem.title}
                      className="aspect-[4/3] size-full object-cover lg:aspect-auto lg:h-full"
                      src={
                        previewItem.mainImageUrl ??
                        previewItem.cardImageUrl ??
                        ""
                      }
                    />
                  ) : null}
                  {previewItem.galleryImages.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {previewItem.galleryImages.slice(0, 4).map((url, idx) => (
                        <img
                          alt={`${previewItem.title} ${idx + 1}`}
                          className="aspect-[4/3] w-full object-cover"
                          key={url}
                          src={url}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {previewItem.philosophyHeading ||
              previewItem.philosophyBody.length > 0 ? (
                <section className="grid gap-6 border-t border-[#DEDAD1] pt-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                  <div>
                    {previewItem.philosophyEyebrow ? (
                      <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                        {previewItem.philosophyEyebrow}
                      </p>
                    ) : null}
                    {previewItem.philosophyHeading ? (
                      <h5 className="text-xl font-semibold text-[#292725] sm:text-2xl">
                        {previewItem.philosophyHeading}
                      </h5>
                    ) : null}
                  </div>
                  <div className="space-y-3">
                    {previewItem.philosophyBody.map((p, i) => (
                      <p className="text-sm leading-6 text-[#494949]" key={i}>
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
