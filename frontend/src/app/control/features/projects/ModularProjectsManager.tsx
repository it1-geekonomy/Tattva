"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  Eye,
  FolderKanban,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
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

const MODULAR_CATEGORIES = [
  "Living Room",
  "Kitchen",
  "Bedroom",
  "Dining",
  "Wardrobe",
  "Entire Home",
] as const;

type ModularFact = { label: string; value: string };

type ModularSpaceItem = {
  id?: string;
  title: string;
  description: string;
  displayOrder: string;
  existingImageUrl: string | null;
  imageFile: File | null;
  removeImage: boolean;
};

type ModularProject = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  cardImageUrl: string | null;
  overviewEyebrow: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  overviewFacts: ModularFact[];
  galleryEyebrow: string;
  galleryHeading: string;
  galleryCaption: string;
  galleryMainImageUrl: string | null;
  galleryImages: string[];
  narrativeEyebrow: string;
  narrativeHeading: string;
  narrativeParagraphs: string[];
  detailsEyebrow: string;
  detailsHeading: string;
  detailsParagraphs: string[];
  detailsImageUrl: string | null;
  spacesEyebrow: string;
  spacesHeading: string;
  spacesFootnote: string;
  spaces: ModularSpaceItem[];
  showOnHome: boolean;
  displayOrder: number;
  status: ContentStatus;
};

type ModularProjectForm = {
  title: string;
  slug: string;
  category: string;
  description: string;
  overviewEyebrow: string;
  overviewHeading: string;
  overviewParagraphs: string;
  galleryEyebrow: string;
  galleryHeading: string;
  galleryCaption: string;
  narrativeEyebrow: string;
  narrativeHeading: string;
  narrativeParagraphs: string;
  detailsEyebrow: string;
  detailsHeading: string;
  detailsParagraphs: string;
  spacesEyebrow: string;
  spacesHeading: string;
  spacesFootnote: string;
  showOnHome: boolean;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: ModularProjectForm = {
  title: "",
  slug: "",
  category: "Entire Home",
  description: "",
  overviewEyebrow: "PROJECT OVERVIEW",
  overviewHeading: "",
  overviewParagraphs: "",
  galleryEyebrow: "THE GALLERY",
  galleryHeading: "A closer look",
  galleryCaption: "",
  narrativeEyebrow: "DESIGN PHILOSOPHY",
  narrativeHeading: "",
  narrativeParagraphs: "",
  detailsEyebrow: "PROJECT DETAILS",
  detailsHeading: "",
  detailsParagraphs: "",
  spacesEyebrow: "ROOM BY ROOM",
  spacesHeading: "Spaces in this home",
  spacesFootnote: "",
  showOnHome: false,
  displayOrder: "1",
  status: "draft",
};

const emptySpace = (order: number): ModularSpaceItem => ({
  title: "",
  description: "",
  displayOrder: String(order),
  existingImageUrl: null,
  imageFile: null,
  removeImage: false,
});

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

function mapModularProject(entry: Record<string, unknown>): ModularProject {
  const factsRaw = Array.isArray(entry.overviewFacts)
    ? entry.overviewFacts
    : [];
  const spacesRaw = Array.isArray(entry.spaces) ? entry.spaces : [];

  return {
    id: str(entry.id),
    title: str(entry.title),
    slug: str(entry.slug),
    category: str(entry.category) || "Entire Home",
    description: str(entry.description),
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    overviewEyebrow: str(entry.overviewEyebrow),
    overviewHeading: str(entry.overviewHeading),
    overviewParagraphs: strArray(entry.overviewParagraphs),
    overviewFacts: factsRaw.filter(isRecord).map((f) => ({
      label: str(f.label),
      value: str(f.value),
    })),
    galleryEyebrow: str(entry.galleryEyebrow),
    galleryHeading: str(entry.galleryHeading),
    galleryCaption: str(entry.galleryCaption),
    galleryMainImageUrl:
      typeof entry.galleryMainImageUrl === "string"
        ? entry.galleryMainImageUrl
        : null,
    galleryImages: strArray(entry.galleryImages),
    narrativeEyebrow: str(entry.narrativeEyebrow),
    narrativeHeading: str(entry.narrativeHeading),
    narrativeParagraphs: strArray(entry.narrativeParagraphs),
    detailsEyebrow: str(entry.detailsEyebrow),
    detailsHeading: str(entry.detailsHeading),
    detailsParagraphs: strArray(entry.detailsParagraphs),
    detailsImageUrl:
      typeof entry.detailsImageUrl === "string" ? entry.detailsImageUrl : null,
    spacesEyebrow: str(entry.spacesEyebrow),
    spacesHeading: str(entry.spacesHeading),
    spacesFootnote: str(entry.spacesFootnote),
    spaces: spacesRaw.filter(isRecord).map((s, idx) => ({
      id: typeof s.id === "string" ? s.id : undefined,
      title: str(s.title),
      description: str(s.description),
      displayOrder:
        typeof s.displayOrder === "number"
          ? String(s.displayOrder)
          : String(idx + 1),
      existingImageUrl: typeof s.imageUrl === "string" ? s.imageUrl : null,
      imageFile: null,
      removeImage: false,
    })),
    showOnHome: entry.showOnHome === true,
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

function toForm(item: ModularProject): ModularProjectForm {
  return {
    title: item.title,
    slug: item.slug,
    category: item.category,
    description: item.description,
    overviewEyebrow: item.overviewEyebrow || "PROJECT OVERVIEW",
    overviewHeading: item.overviewHeading,
    overviewParagraphs: item.overviewParagraphs.join("\n\n"),
    galleryEyebrow: item.galleryEyebrow || "THE GALLERY",
    galleryHeading: item.galleryHeading || "A closer look",
    galleryCaption: item.galleryCaption,
    narrativeEyebrow: item.narrativeEyebrow || "DESIGN PHILOSOPHY",
    narrativeHeading: item.narrativeHeading,
    narrativeParagraphs: item.narrativeParagraphs.join("\n\n"),
    detailsEyebrow: item.detailsEyebrow || "PROJECT DETAILS",
    detailsHeading: item.detailsHeading,
    detailsParagraphs: item.detailsParagraphs.join("\n\n"),
    spacesEyebrow: item.spacesEyebrow || "ROOM BY ROOM",
    spacesHeading: item.spacesHeading || "Spaces in this home",
    spacesFootnote: item.spacesFootnote,
    showOnHome: item.showOnHome,
    displayOrder: String(item.displayOrder),
    status: item.status,
  };
}

export function ModularProjectsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <ModularProjectsContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function ModularProjectsContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [projects, setProjects] = useState<ModularProject[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<ModularProject | null>(null);
  const [previewItem, setPreviewItem] = useState<ModularProject | null>(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [form, setForm] = useState<ModularProjectForm>(emptyForm);

  const [overviewFacts, setOverviewFacts] = useState<ModularFact[]>([]);
  const [spaces, setSpaces] = useState<ModularSpaceItem[]>([]);

  const [cardImage, setCardImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [detailsImage, setDetailsImage] = useState<File | null>(null);
  const [removeDetailsImage, setRemoveDetailsImage] = useState(false);
  const [galleryMainImage, setGalleryMainImage] = useState<File | null>(null);
  const [removeGalleryMainImage, setRemoveGalleryMainImage] = useState(false);
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>(
    [],
  );
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const resetState = useCallback((item?: ModularProject | null) => {
    setCardImage(null);
    setRemoveCardImage(false);
    setDetailsImage(null);
    setRemoveDetailsImage(false);
    setGalleryMainImage(null);
    setRemoveGalleryMainImage(false);
    setExistingGalleryImages(item?.galleryImages ?? []);
    setNewGalleryFiles([]);
    setOverviewFacts(item?.overviewFacts ?? []);
    setSpaces(item?.spaces ?? []);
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
        ? `/modular-projects/deleted?${query.toString()}`
        : `/modular-projects?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "modular projects",
      mapModularProject,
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
          : "Could not load modular projects.",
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
      resetState(null);
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      let cancelled = false;
      void adminApi(`/modular-projects/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapModularProject(res.data);
            setEditingItem(loaded);
            setIsSlugManual(true);
            setForm(toForm(loaded));
            resetState(loaded);
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load modular project.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, editId, editingItem, resetState, total]);

  function openCreateForm() {
    setEditingItem(null);
    setIsSlugManual(false);
    setForm({ ...emptyForm, displayOrder: String(total + 1) });
    resetState(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: ModularProject) {
    setEditingItem(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  async function openPreview(id: string) {
    try {
      const res = await adminApi(`/modular-projects/${encodeURIComponent(id)}`);
      if (isRecord(res) && isRecord(res.data)) {
        setPreviewItem(mapModularProject(res.data));
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load modular project.",
      );
    }
  }

  function closeForm() {
    setEditingItem(null);
    resetState(null);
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
      ["overviewEyebrow", form.overviewEyebrow],
      ["overviewHeading", form.overviewHeading],
      ["galleryEyebrow", form.galleryEyebrow],
      ["galleryHeading", form.galleryHeading],
      ["galleryCaption", form.galleryCaption],
      ["narrativeEyebrow", form.narrativeEyebrow],
      ["narrativeHeading", form.narrativeHeading],
      ["detailsEyebrow", form.detailsEyebrow],
      ["detailsHeading", form.detailsHeading],
      ["spacesEyebrow", form.spacesEyebrow],
      ["spacesHeading", form.spacesHeading],
      ["spacesFootnote", form.spacesFootnote],
    ] as const;
    for (const [key, val] of optional) {
      if (val.trim() || editingItem) body.set(key, val.trim());
    }

    body.set(
      "overviewParagraphs",
      JSON.stringify(
        form.overviewParagraphs
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      ),
    );
    body.set(
      "narrativeParagraphs",
      JSON.stringify(
        form.narrativeParagraphs
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      ),
    );
    body.set(
      "detailsParagraphs",
      JSON.stringify(
        form.detailsParagraphs
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      ),
    );
    body.set(
      "overviewFacts",
      JSON.stringify(
        overviewFacts
          .filter((f) => f.label.trim() && f.value.trim())
          .map((f) => ({ label: f.label.trim(), value: f.value.trim() })),
      ),
    );
    body.set(
      "spaces",
      JSON.stringify(
        spaces.map((s, idx) => ({
          ...(s.id ? { id: s.id } : {}),
          title: s.title.trim(),
          description: s.description.trim(),
          displayOrder: Number(s.displayOrder) || idx + 1,
          existingImageUrl: s.removeImage ? null : s.existingImageUrl,
        })),
      ),
    );

    if (cardImage) body.set("cardImage", cardImage);
    if (detailsImage) {
      body.set("detailsImage", detailsImage);
    } else if (editingItem && removeDetailsImage) {
      body.set("removeDetailsImage", "true");
    }
    if (galleryMainImage) {
      body.set("galleryMainImage", galleryMainImage);
    } else if (editingItem && removeGalleryMainImage) {
      body.set("removeGalleryMainImage", "true");
    }
    if (editingItem) {
      body.set("existingGalleryImages", JSON.stringify(existingGalleryImages));
    }
    newGalleryFiles.forEach((file) => body.append("galleryImages", file));
    spaces.forEach((s, idx) => {
      if (s.imageFile) body.set(`spaceImage_${idx}`, s.imageFile);
    });

    try {
      if (editingItem) {
        await adminApi(`/modular-projects/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Modular project updated successfully.");
      } else {
        await adminApi("/modular-projects", { method: "POST", body });
        setSuccessMessage("Modular project created successfully.");
      }
      closeForm();
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save modular project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: ModularProject) {
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/modular-projects/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Modular project moved to Trash.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete modular project.",
      );
    }
  }

  async function handleRestore(item: ModularProject) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/modular-projects/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Modular project restored successfully.");
      await loadProjects();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore modular project.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add portfolio"
        description="Manage Portfolio and Homepage projects shown on the Modular website."
        eyebrow="Modular website"
        eyebrowColorClass="text-[#58715e]"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Portfolio"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Modular projects list view"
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
            searchPlaceholder="Search portfolio..."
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
                  ? "Edit modular project"
                  : "Create modular project"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure portfolio card, banner, overview, gallery, narrative,
                and room spaces.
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
              Category
              <ControlSelect
                ariaLabel="Category"
                className="mt-2"
                onChange={(nextValue) =>
                  setForm((c) => ({ ...c, category: nextValue }))
                }
                options={MODULAR_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: cat,
                }))}
                value={form.category}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Card description
              <textarea
                className="mt-2 min-h-20 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, description: e.target.value }))
                }
                required
                value={form.description}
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
              existingUrl={editingItem?.galleryMainImageUrl ?? null}
              file={galleryMainImage}
              isRemoved={removeGalleryMainImage}
              label="Main detail image (optional)"
              onFileChange={setGalleryMainImage}
              onRemoveExistingChange={setRemoveGalleryMainImage}
            />

            <div className="space-y-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                  Overview & Key Facts
                </p>
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] bg-white px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                  onClick={() =>
                    setOverviewFacts((c) => [...c, { label: "", value: "" }])
                  }
                  type="button"
                >
                  <Plus className="size-3.5" />
                  Add fact
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#383234]">
                  Overview eyebrow
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={100}
                    onChange={(e) =>
                      setForm((c) => ({
                        ...c,
                        overviewEyebrow: e.target.value,
                      }))
                    }
                    value={form.overviewEyebrow}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Overview heading
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({
                        ...c,
                        overviewHeading: e.target.value,
                      }))
                    }
                    value={form.overviewHeading}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Overview paragraphs (blank line between)
                  <textarea
                    className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                    onChange={(e) =>
                      setForm((c) => ({
                        ...c,
                        overviewParagraphs: e.target.value,
                      }))
                    }
                    value={form.overviewParagraphs}
                  />
                </label>
              </div>
              {overviewFacts.map((fact, idx) => (
                <div
                  className="grid gap-3 rounded-md border border-[#e7e1e2] bg-white p-3 sm:grid-cols-[1fr_1fr_auto]"
                  key={idx}
                >
                  <input
                    className="h-11 rounded-md border border-[#e7e1e2] px-3 text-sm"
                    onChange={(e) =>
                      setOverviewFacts((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item,
                        ),
                      )
                    }
                    placeholder="Label (e.g. Configuration)"
                    required
                    value={fact.label}
                  />
                  <input
                    className="h-11 rounded-md border border-[#e7e1e2] px-3 text-sm"
                    onChange={(e) =>
                      setOverviewFacts((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, value: e.target.value } : item,
                        ),
                      )
                    }
                    placeholder="Value (e.g. 3 BHK)"
                    required
                    value={fact.value}
                  />
                  <button
                    className="grid size-11 place-items-center rounded-md border border-[#e7e1e2] text-[#a45a5a] hover:bg-red-50"
                    onClick={() =>
                      setOverviewFacts((c) => c.filter((_, i) => i !== idx))
                    }
                    type="button"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                Gallery section (1 big + 4 small)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#383234]">
                  Gallery eyebrow
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={100}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, galleryEyebrow: e.target.value }))
                    }
                    value={form.galleryEyebrow}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Gallery heading
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, galleryHeading: e.target.value }))
                    }
                    value={form.galleryHeading}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Gallery caption (optional)
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, galleryCaption: e.target.value }))
                    }
                    placeholder="e.g. Project views and illustrative references for individual spaces."
                    value={form.galleryCaption}
                  />
                </label>
              </div>
              <MultiImageUploadField
                existingUrls={existingGalleryImages}
                files={newGalleryFiles}
                label="Gallery grid images (4 small images on right)"
                maxFiles={4}
                onExistingUrlsChange={setExistingGalleryImages}
                onFilesChange={setNewGalleryFiles}
              />
            </div>

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e] sm:col-span-2">
                Narrative section
              </p>
              <label className="text-sm font-medium text-[#383234]">
                Narrative eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      narrativeEyebrow: e.target.value,
                    }))
                  }
                  value={form.narrativeEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Narrative heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      narrativeHeading: e.target.value,
                    }))
                  }
                  value={form.narrativeHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Narrative paragraphs (blank line between)
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      narrativeParagraphs: e.target.value,
                    }))
                  }
                  value={form.narrativeParagraphs}
                />
              </label>
            </div>

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e] sm:col-span-2">
                Project Details section
              </p>
              <label className="text-sm font-medium text-[#383234]">
                Details eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, detailsEyebrow: e.target.value }))
                  }
                  value={form.detailsEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Details heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, detailsHeading: e.target.value }))
                  }
                  placeholder="e.g. Designing for the way a family lives"
                  value={form.detailsHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Details paragraphs (blank line between)
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      detailsParagraphs: e.target.value,
                    }))
                  }
                  value={form.detailsParagraphs}
                />
              </label>
              <ImageUploadField
                className="sm:col-span-2"
                existingUrl={editingItem?.detailsImageUrl ?? null}
                file={detailsImage}
                isRemoved={removeDetailsImage}
                label="Details side image (optional)"
                onFileChange={setDetailsImage}
                onRemoveExistingChange={setRemoveDetailsImage}
              />
            </div>

            <div className="space-y-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                  Spaces ({spaces.length})
                </p>
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] bg-white px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                  onClick={() =>
                    setSpaces((c) => [...c, emptySpace(c.length + 1)])
                  }
                  type="button"
                >
                  <Plus className="size-3.5" />
                  Add space
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#383234]">
                  Spaces eyebrow
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={100}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, spacesEyebrow: e.target.value }))
                    }
                    placeholder="e.g. ROOM BY ROOM"
                    value={form.spacesEyebrow}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Spaces heading
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, spacesHeading: e.target.value }))
                    }
                    placeholder="e.g. Spaces in this home"
                    value={form.spacesHeading}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Footnote (optional)
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, spacesFootnote: e.target.value }))
                    }
                    placeholder="e.g. Some room photographs are illustrative references."
                    value={form.spacesFootnote}
                  />
                </label>
              </div>
              {spaces.map((space, idx) => (
                <fieldset
                  className="grid gap-4 rounded-md border border-[#e7e1e2] bg-white p-4 sm:grid-cols-2"
                  key={idx}
                >
                  <div className="flex items-center justify-between sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                      Space {idx + 1}
                    </span>
                    <button
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#a45a5a] hover:bg-red-50"
                      onClick={() =>
                        setSpaces((c) => c.filter((_, i) => i !== idx))
                      }
                      type="button"
                    >
                      <Trash2 className="size-3.5" />
                      Remove
                    </button>
                  </div>
                  <label className="text-sm font-medium text-[#383234]">
                    Space title
                    <input
                      className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                      maxLength={255}
                      onChange={(e) =>
                        setSpaces((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, title: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      value={space.title}
                    />
                  </label>
                  <label className="text-sm font-medium text-[#383234]">
                    Display order
                    <input
                      className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                      min={1}
                      onChange={(e) =>
                        setSpaces((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, displayOrder: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      type="number"
                      value={space.displayOrder}
                    />
                  </label>
                  <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                    Description
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                      onChange={(e) =>
                        setSpaces((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, description: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      value={space.description}
                    />
                  </label>
                  <ImageUploadField
                    className="sm:col-span-2"
                    existingUrl={space.existingImageUrl}
                    file={space.imageFile}
                    isRemoved={space.removeImage}
                    label="Space image (optional)"
                    onFileChange={(file) =>
                      setSpaces((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, imageFile: file } : item,
                        ),
                      )
                    }
                    onRemoveExistingChange={(removed) =>
                      setSpaces((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, removeImage: removed } : item,
                        ),
                      )
                    }
                  />
                </fieldset>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#383234] sm:col-span-2">
              <input
                checked={form.showOnHome}
                onChange={(e) =>
                  setForm((c) => ({ ...c, showOnHome: e.target.checked }))
                }
                type="checkbox"
              />
              Show on Modular homepage (Our Work / Portfolio section)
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
                {listMode === "trash" ? "Trash" : "Portfolio"}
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#58715e]">
                  Modular portfolio preview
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

            <div className="bg-white">
              <section className="px-6 py-8 sm:px-8">
                <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                  <div>
                    {previewItem.overviewEyebrow ? (
                      <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                        {previewItem.overviewEyebrow}
                      </p>
                    ) : null}
                    <h4 className="text-2xl font-semibold text-[#292725]">
                      {previewItem.overviewHeading || previewItem.title}
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {previewItem.overviewParagraphs.length > 0 ? (
                      previewItem.overviewParagraphs.map((p, i) => (
                        <p className="text-sm leading-6 text-[#494949]" key={i}>
                          {p}
                        </p>
                      ))
                    ) : (
                      <p className="text-sm leading-6 text-[#494949]">
                        {previewItem.description}
                      </p>
                    )}
                  </div>
                </div>

                {previewItem.overviewFacts.length > 0 ? (
                  <div className="mt-6 grid gap-4 border-t border-[#DEDAD1] pt-6 sm:grid-cols-4">
                    {previewItem.overviewFacts.map((fact, i) => (
                      <div key={i}>
                        <p className="text-xs uppercase tracking-wide text-[#716a6c]">
                          {fact.label}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#292725]">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>

              {previewItem.galleryMainImageUrl ||
              previewItem.cardImageUrl ||
              previewItem.galleryImages.length > 0 ? (
                <section className="bg-[#F5F2EF] px-6 py-8 sm:px-8">
                  {previewItem.galleryEyebrow ? (
                    <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                      {previewItem.galleryEyebrow}
                    </p>
                  ) : null}
                  {previewItem.galleryHeading ? (
                    <h4 className="pb-2 text-2xl font-semibold text-[#292725]">
                      {previewItem.galleryHeading}
                    </h4>
                  ) : null}
                  {previewItem.galleryCaption ? (
                    <p className="pb-5 text-xs text-[#716a6c]">
                      {previewItem.galleryCaption}
                    </p>
                  ) : null}
                  <div className="grid gap-4 lg:grid-cols-2">
                    {previewItem.galleryMainImageUrl ||
                    previewItem.cardImageUrl ? (
                      <img
                        alt={`${previewItem.title} main`}
                        className="aspect-[4/3] size-full object-cover lg:aspect-auto lg:h-full"
                        src={
                          previewItem.galleryMainImageUrl ??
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
                </section>
              ) : null}

              {previewItem.narrativeHeading ||
              previewItem.narrativeParagraphs.length > 0 ? (
                <section className="border-b border-[#DEDAD1] px-6 py-8 sm:px-8">
                  <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <div>
                      {previewItem.narrativeEyebrow ? (
                        <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                          {previewItem.narrativeEyebrow}
                        </p>
                      ) : null}
                      {previewItem.narrativeHeading ? (
                        <h4 className="text-2xl font-semibold text-[#292725]">
                          {previewItem.narrativeHeading}
                        </h4>
                      ) : null}
                    </div>
                    <div className="space-y-3">
                      {previewItem.narrativeParagraphs.map((p, i) => (
                        <p
                          className="text-sm leading-6 text-[#494949]"
                          key={i}
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </section>
              ) : null}

              {previewItem.spaces.length > 0 ? (
                <section className="px-6 py-8 sm:px-8">
                  {previewItem.spacesEyebrow ? (
                    <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                      {previewItem.spacesEyebrow}
                    </p>
                  ) : null}
                  {previewItem.spacesHeading ? (
                    <h4 className="pb-5 text-2xl font-semibold text-[#292725]">
                      {previewItem.spacesHeading}
                    </h4>
                  ) : null}
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {previewItem.spaces.map((space, idx) => (
                      <div
                        className="border border-[#ece6e6] bg-white"
                        key={space.id ?? idx}
                      >
                        {space.existingImageUrl ? (
                          <img
                            alt={space.title}
                            className="aspect-[16/10] w-full object-cover"
                            src={space.existingImageUrl}
                          />
                        ) : null}
                        <div className="p-4">
                          <h5 className="font-semibold text-[#292725]">
                            {space.title}
                          </h5>
                          <p className="mt-1 text-xs leading-5 text-[#494949]">
                            {space.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {previewItem.spacesFootnote ? (
                    <p className="mt-4 text-xs text-[#716a6c]">
                      {previewItem.spacesFootnote}
                    </p>
                  ) : null}
                </section>
              ) : null}

              {previewItem.detailsHeading ||
              previewItem.detailsParagraphs.length > 0 ||
              previewItem.detailsImageUrl ? (
                <section className="bg-[#FAF7F2] px-6 py-8 sm:px-8">
                  <div className="grid items-start gap-6 sm:grid-cols-2 md:gap-10">
                    {previewItem.detailsImageUrl ? (
                      <div className="aspect-[16/10] overflow-hidden bg-[#E8E2DA]">
                        <img
                          alt={previewItem.detailsHeading || previewItem.title}
                          className="size-full object-cover"
                          src={previewItem.detailsImageUrl}
                        />
                      </div>
                    ) : (
                      <div />
                    )}
                    <div>
                      {previewItem.detailsEyebrow ? (
                        <p className="pb-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#AC2A4E]">
                          {previewItem.detailsEyebrow}
                        </p>
                      ) : null}
                      {previewItem.detailsHeading ? (
                        <h4 className="pb-4 text-2xl font-medium text-[#494949]">
                          {previewItem.detailsHeading}
                        </h4>
                      ) : null}
                      <div className="space-y-4">
                        {previewItem.detailsParagraphs.map((p, i) => (
                          <div key={i}>
                            {i > 0 ? (
                              <hr className="mb-4 border-t border-[#DEDAD1]" />
                            ) : null}
                            <p className="text-sm leading-6 text-[#494949]">
                              {p}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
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
