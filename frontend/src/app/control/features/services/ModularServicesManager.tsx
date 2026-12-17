"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Eye, Pencil, Plus, RotateCcw, Settings, Trash2, X } from "lucide-react";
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
import { adminApi, isRecord } from "../../lib/admin-api";

type ModularLayoutItem = {
  id?: string;
  number: string;
  title: string;
  description: string;
  imageAlt: string;
  displayOrder: string;
  existingImageUrl: string | null;
  imageFile: File | null;
  removeImage: boolean;
};

type ModularDesignDetailItem = {
  title: string;
  description: string;
};

type ModularService = {
  id: string;
  title: string;
  slug: string;
  description: string;
  cardImageUrl: string | null;
  cardImageAlt: string;
  bannerImageUrl: string | null;
  bannerTitle: string;
  introEyebrow: string;
  introHeadingLines: string[];
  introParagraphs: string[];
  layoutsEyebrow: string;
  layoutsHeading: string;
  layoutsDescription: string;
  layouts: ModularLayoutItem[];
  designDetailsEyebrow: string;
  designDetailsHeading: string;
  designDetailsImageUrl: string | null;
  designDetailsImageAlt: string;
  designDetails: ModularDesignDetailItem[];
  displayOrder: number;
  status: ContentStatus;
};

type ModularServiceForm = {
  title: string;
  slug: string;
  description: string;
  cardImageAlt: string;
  bannerTitle: string;
  introEyebrow: string;
  introHeadingLines: string;
  introParagraphs: string;
  layoutsEyebrow: string;
  layoutsHeading: string;
  layoutsDescription: string;
  designDetailsEyebrow: string;
  designDetailsHeading: string;
  designDetailsImageAlt: string;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: ModularServiceForm = {
  title: "",
  slug: "",
  description: "",
  cardImageAlt: "",
  bannerTitle: "",
  introEyebrow: "",
  introHeadingLines: "",
  introParagraphs: "",
  layoutsEyebrow: "",
  layoutsHeading: "",
  layoutsDescription: "",
  designDetailsEyebrow: "DESIGN DETAILS",
  designDetailsHeading: "",
  designDetailsImageAlt: "",
  displayOrder: "1",
  status: "draft",
};

const emptyLayout = (order: number): ModularLayoutItem => ({
  number: String(order).padStart(2, "0"),
  title: "",
  description: "",
  imageAlt: "",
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

function mapModularService(entry: Record<string, unknown>): ModularService {
  const layoutsRaw = Array.isArray(entry.layouts) ? entry.layouts : [];
  const detailsRaw = Array.isArray(entry.designDetails)
    ? entry.designDetails
    : [];

  return {
    id: str(entry.id),
    title: str(entry.title),
    slug: str(entry.slug),
    description: str(entry.description),
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    cardImageAlt: str(entry.cardImageAlt),
    bannerImageUrl:
      typeof entry.bannerImageUrl === "string" ? entry.bannerImageUrl : null,
    bannerTitle: str(entry.bannerTitle),
    introEyebrow: str(entry.introEyebrow),
    introHeadingLines: strArray(entry.introHeadingLines),
    introParagraphs: strArray(entry.introParagraphs),
    layoutsEyebrow: str(entry.layoutsEyebrow),
    layoutsHeading: str(entry.layoutsHeading),
    layoutsDescription: str(entry.layoutsDescription),
    layouts: layoutsRaw.filter(isRecord).map((l, idx) => ({
      id: typeof l.id === "string" ? l.id : undefined,
      number: str(l.number) || String(idx + 1).padStart(2, "0"),
      title: str(l.title),
      description: str(l.description),
      imageAlt: str(l.imageAlt),
      displayOrder:
        typeof l.displayOrder === "number"
          ? String(l.displayOrder)
          : String(idx + 1),
      existingImageUrl: typeof l.imageUrl === "string" ? l.imageUrl : null,
      imageFile: null,
      removeImage: false,
    })),
    designDetailsEyebrow: str(entry.designDetailsEyebrow),
    designDetailsHeading: str(entry.designDetailsHeading),
    designDetailsImageUrl:
      typeof entry.designDetailsImageUrl === "string"
        ? entry.designDetailsImageUrl
        : null,
    designDetailsImageAlt: str(entry.designDetailsImageAlt),
    designDetails: detailsRaw.filter(isRecord).map((d) => ({
      title: str(d.title),
      description: str(d.description),
    })),
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

function toForm(item: ModularService): ModularServiceForm {
  return {
    title: item.title,
    slug: item.slug,
    description: item.description,
    cardImageAlt: item.cardImageAlt,
    bannerTitle: item.bannerTitle,
    introEyebrow: item.introEyebrow,
    introHeadingLines: item.introHeadingLines.join("\n"),
    introParagraphs: item.introParagraphs.join("\n\n"),
    layoutsEyebrow: item.layoutsEyebrow,
    layoutsHeading: item.layoutsHeading,
    layoutsDescription: item.layoutsDescription,
    designDetailsEyebrow: item.designDetailsEyebrow || "DESIGN DETAILS",
    designDetailsHeading: item.designDetailsHeading,
    designDetailsImageAlt: item.designDetailsImageAlt,
    displayOrder: String(item.displayOrder),
    status: item.status,
  };
}

export function ModularServicesManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <ModularServicesContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function ModularServicesContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [services, setServices] = useState<ModularService[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<ModularService | null>(null);
  const [previewItem, setPreviewItem] = useState<ModularService | null>(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [form, setForm] = useState<ModularServiceForm>(emptyForm);
  const [layouts, setLayouts] = useState<ModularLayoutItem[]>([]);
  const [designDetails, setDesignDetails] = useState<ModularDesignDetailItem[]>(
    [],
  );

  const [cardImage, setCardImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [removeBannerImage, setRemoveBannerImage] = useState(false);
  const [designDetailsImage, setDesignDetailsImage] = useState<File | null>(
    null,
  );
  const [removeDesignDetailsImage, setRemoveDesignDetailsImage] =
    useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const resetFiles = useCallback(() => {
    setCardImage(null);
    setRemoveCardImage(false);
    setBannerImage(null);
    setRemoveBannerImage(false);
    setDesignDetailsImage(null);
    setRemoveDesignDetailsImage(false);
  }, []);

  const fetchServices = useCallback(async () => {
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
        ? `/modular-services/deleted?${query.toString()}`
        : `/modular-services?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "modular services",
      mapModularService,
    );
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchServices();
      setServices(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load modular services.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchServices]);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setIsSlugManual(false);
      setForm({ ...emptyForm, displayOrder: String(total + 1) });
      setLayouts([]);
      setDesignDetails([]);
      resetFiles();
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      let cancelled = false;
      void adminApi(`/modular-services/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapModularService(res.data);
            setEditingItem(loaded);
            setIsSlugManual(true);
            setForm(toForm(loaded));
            setLayouts(loaded.layouts);
            setDesignDetails(loaded.designDetails);
            resetFiles();
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load modular service.",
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
    setLayouts([]);
    setDesignDetails([]);
    resetFiles();
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: ModularService) {
    setEditingItem(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  async function openPreview(id: string) {
    try {
      const res = await adminApi(`/modular-services/${encodeURIComponent(id)}`);
      if (isRecord(res) && isRecord(res.data)) {
        setPreviewItem(mapModularService(res.data));
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load modular service.",
      );
    }
  }

  function closeForm() {
    setEditingItem(null);
    setLayouts([]);
    setDesignDetails([]);
    resetFiles();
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
    body.set("description", form.description.trim());
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    body.set("status", form.status);

    const optionalFields = [
      ["bannerTitle", form.bannerTitle],
      ["introEyebrow", form.introEyebrow],
      ["layoutsEyebrow", form.layoutsEyebrow],
      ["layoutsHeading", form.layoutsHeading],
      ["layoutsDescription", form.layoutsDescription],
      ["designDetailsEyebrow", form.designDetailsEyebrow],
      ["designDetailsHeading", form.designDetailsHeading],
    ] as const;

    for (const [key, val] of optionalFields) {
      if (val.trim() || editingItem) {
        body.set(key, val.trim());
      }
    }

    const headingLines = form.introHeadingLines
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const paragraphs = form.introParagraphs
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    body.set("introHeadingLines", JSON.stringify(headingLines));
    body.set("introParagraphs", JSON.stringify(paragraphs));
    body.set(
      "designDetails",
      JSON.stringify(
        designDetails
          .filter((d) => d.title.trim() && d.description.trim())
          .map((d) => ({
            title: d.title.trim(),
            description: d.description.trim(),
          })),
      ),
    );
    body.set(
      "layouts",
      JSON.stringify(
        layouts.map((layout, index) => ({
          ...(layout.id ? { id: layout.id } : {}),
          number: layout.number.trim(),
          title: layout.title.trim(),
          description: layout.description.trim(),
          displayOrder: Number(layout.displayOrder) || index + 1,
          existingImageUrl: layout.removeImage ? null : layout.existingImageUrl,
        })),
      ),
    );

    if (cardImage) body.set("cardImage", cardImage);
    if (bannerImage) {
      body.set("bannerImage", bannerImage);
    } else if (editingItem && removeBannerImage) {
      body.set("removeBannerImage", "true");
    }
    if (designDetailsImage) {
      body.set("designDetailsImage", designDetailsImage);
    } else if (editingItem && removeDesignDetailsImage) {
      body.set("removeDesignDetailsImage", "true");
    }

    layouts.forEach((layout, index) => {
      if (layout.imageFile) {
        body.set(`layoutImage_${index}`, layout.imageFile);
      }
    });

    try {
      if (editingItem) {
        await adminApi(`/modular-services/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Modular service updated successfully.");
      } else {
        await adminApi("/modular-services", { method: "POST", body });
        setSuccessMessage("Modular service created successfully.");
      }
      closeForm();
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save modular service.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: ModularService) {
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/modular-services/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Modular service moved to Trash.");
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete modular service.",
      );
    }
  }

  async function handleRestore(item: ModularService) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/modular-services/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Modular service restored successfully.");
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore modular service.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add service"
        description="Manage services, layouts, and design details shown on the Modular website."
        eyebrow="Modular website"
        eyebrowColorClass="text-[#58715e]"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Services"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Modular services list view"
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
            searchPlaceholder="Search services..."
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
                {editingItem ? "Edit modular service" : "Create modular service"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure the service card, banner, intro, layouts, and design
                details.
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
              existingUrl={editingItem?.bannerImageUrl ?? null}
              file={bannerImage}
              isRemoved={removeBannerImage}
              label="Detail banner image (optional)"
              onFileChange={setBannerImage}
              onRemoveExistingChange={setRemoveBannerImage}
            />

            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Detail banner title (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, bannerTitle: e.target.value }))
                }
                value={form.bannerTitle}
              />
            </label>

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e] sm:col-span-2">
                Intro section
              </p>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Intro eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, introEyebrow: e.target.value }))
                  }
                  placeholder="e.g. THE KITCHEN, RECONSIDERED"
                  value={form.introEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Heading lines (one per line)
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      introHeadingLines: e.target.value,
                    }))
                  }
                  placeholder={"A place for everything.\nRoom to live."}
                  value={form.introHeadingLines}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Intro paragraphs (blank line between)
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, introParagraphs: e.target.value }))
                  }
                  value={form.introParagraphs}
                />
              </label>
            </div>

            <div className="space-y-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                  Layouts section ({layouts.length})
                </p>
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] bg-white px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                  onClick={() =>
                    setLayouts((c) => [...c, emptyLayout(c.length + 1)])
                  }
                  type="button"
                >
                  <Plus className="size-3.5" />
                  Add layout
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#383234]">
                  Layouts eyebrow
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={100}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, layoutsEyebrow: e.target.value }))
                    }
                    placeholder="e.g. KITCHEN LAYOUTS"
                    value={form.layoutsEyebrow}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Layouts heading
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={255}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, layoutsHeading: e.target.value }))
                    }
                    placeholder="e.g. Find the right layout"
                    value={form.layoutsHeading}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Layouts description
                  <textarea
                    className="mt-2 min-h-20 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                    onChange={(e) =>
                      setForm((c) => ({
                        ...c,
                        layoutsDescription: e.target.value,
                      }))
                    }
                    value={form.layoutsDescription}
                  />
                </label>
              </div>

              {layouts.map((layout, idx) => (
                <fieldset
                  className="grid gap-4 rounded-md border border-[#e7e1e2] bg-white p-4 sm:grid-cols-2"
                  key={idx}
                >
                  <div className="flex items-center justify-between sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                      Layout {idx + 1}
                    </span>
                    <button
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#a45a5a] hover:bg-red-50"
                      onClick={() =>
                        setLayouts((c) => c.filter((_, i) => i !== idx))
                      }
                      type="button"
                    >
                      <Trash2 className="size-3.5" />
                      Remove
                    </button>
                  </div>
                  <label className="text-sm font-medium text-[#383234]">
                    Number
                    <input
                      className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                      maxLength={20}
                      onChange={(e) =>
                        setLayouts((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, number: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      value={layout.number}
                    />
                  </label>
                  <label className="text-sm font-medium text-[#383234]">
                    Display order
                    <input
                      className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                      min={1}
                      onChange={(e) =>
                        setLayouts((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, displayOrder: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      type="number"
                      value={layout.displayOrder}
                    />
                  </label>
                  <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                    Title
                    <input
                      className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                      maxLength={255}
                      onChange={(e) =>
                        setLayouts((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, title: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      value={layout.title}
                    />
                  </label>
                  <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                    Description
                    <textarea
                      className="mt-2 min-h-20 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                      onChange={(e) =>
                        setLayouts((c) =>
                          c.map((item, i) =>
                            i === idx
                              ? { ...item, description: e.target.value }
                              : item,
                          ),
                        )
                      }
                      required
                      value={layout.description}
                    />
                  </label>
                  <ImageUploadField
                    className="sm:col-span-2"
                    existingUrl={layout.existingImageUrl}
                    file={layout.imageFile}
                    isRemoved={layout.removeImage}
                    label="Layout image (optional)"
                    onFileChange={(file) =>
                      setLayouts((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, imageFile: file } : item,
                        ),
                      )
                    }
                    onRemoveExistingChange={(removed) =>
                      setLayouts((c) =>
                        c.map((item, i) =>
                          i === idx ? { ...item, removeImage: removed } : item,
                        ),
                      )
                    }
                  />
                </fieldset>
              ))}
            </div>

            <div className="space-y-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                  Design details section ({designDetails.length})
                </p>
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] bg-white px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                  onClick={() =>
                    setDesignDetails((c) => [
                      ...c,
                      { title: "", description: "" },
                    ])
                  }
                  type="button"
                >
                  <Plus className="size-3.5" />
                  Add detail item
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-[#383234]">
                  Eyebrow
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                    maxLength={100}
                    onChange={(e) =>
                      setForm((c) => ({
                        ...c,
                        designDetailsEyebrow: e.target.value,
                      }))
                    }
                    value={form.designDetailsEyebrow}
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
                        designDetailsHeading: e.target.value,
                      }))
                    }
                    placeholder="e.g. Considered at every touchpoint"
                    value={form.designDetailsHeading}
                  />
                </label>
                <ImageUploadField
                  className="sm:col-span-2"
                  existingUrl={editingItem?.designDetailsImageUrl ?? null}
                  file={designDetailsImage}
                  isRemoved={removeDesignDetailsImage}
                  label="Design details image (optional)"
                  onFileChange={setDesignDetailsImage}
                  onRemoveExistingChange={setRemoveDesignDetailsImage}
                />
              </div>

              {designDetails.map((detail, idx) => (
                <div
                  className="grid gap-3 rounded-md border border-[#e7e1e2] bg-white p-3 sm:grid-cols-[1fr_2fr_auto]"
                  key={idx}
                >
                  <input
                    aria-label={`Detail ${idx + 1} title`}
                    className="h-11 rounded-md border border-[#e7e1e2] px-3 text-sm"
                    onChange={(e) =>
                      setDesignDetails((c) =>
                        c.map((item, i) =>
                          i === idx
                            ? { ...item, title: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="Title (e.g. Cabinetry & storage)"
                    required
                    value={detail.title}
                  />
                  <input
                    aria-label={`Detail ${idx + 1} description`}
                    className="h-11 rounded-md border border-[#e7e1e2] px-3 text-sm"
                    onChange={(e) =>
                      setDesignDetails((c) =>
                        c.map((item, i) =>
                          i === idx
                            ? { ...item, description: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="Description"
                    required
                    value={detail.description}
                  />
                  <button
                    aria-label={`Remove detail ${idx + 1}`}
                    className="grid size-11 place-items-center rounded-md border border-[#e7e1e2] text-[#a45a5a] hover:bg-red-50"
                    onClick={() =>
                      setDesignDetails((c) => c.filter((_, i) => i !== idx))
                    }
                    type="button"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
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
                    : "Create service"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Services"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}service
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <Settings className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading services...
            </p>
          ) : services.length === 0 ? (
            <EmptyListState
              icon={<Settings className="size-8" />}
              message={
                listMode === "trash" ? "Trash is empty" : "No services found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {services.map((item) => (
                  <article className="space-y-3 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-[#332e30]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-[#8b8285]">
                          /{item.slug}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={item.status} />
                          <span>Order {item.displayOrder}</span>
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
                        Slug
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
                    {services.map((item) => (
                      <tr className="align-middle" key={item.id}>
                        <th
                          className="break-words px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.title}
                        </th>
                        <td className="hidden break-words px-4 py-4 text-[#716a6c] sm:table-cell">
                          {item.slug}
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
                  Modular service preview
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
              {previewItem.bannerImageUrl || previewItem.cardImageUrl ? (
                <div className="relative overflow-hidden">
                  <img
                    alt={previewItem.title}
                    className="h-60 w-full object-cover"
                    src={
                      previewItem.bannerImageUrl ??
                      previewItem.cardImageUrl ??
                      ""
                    }
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/65 via-black/20 to-transparent p-6 sm:p-8">
                    <p className="text-2xl font-semibold text-white sm:text-3xl">
                      {previewItem.bannerTitle || previewItem.title}
                    </p>
                  </div>
                </div>
              ) : null}

              <section className="bg-white px-6 py-8 sm:px-8 sm:py-10">
                <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-10">
                  <div className="min-w-0">
                    {previewItem.introEyebrow ? (
                      <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                        {previewItem.introEyebrow}
                      </p>
                    ) : null}
                    {previewItem.introHeadingLines.length > 0 ? (
                      <h4 className="text-2xl font-semibold leading-tight text-[#292725] sm:text-3xl">
                        {previewItem.introHeadingLines.map((line, i) => (
                          <span className="block" key={i}>
                            {line}
                          </span>
                        ))}
                      </h4>
                    ) : (
                      <h4 className="text-2xl font-semibold text-[#292725]">
                        {previewItem.title}
                      </h4>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-3">
                    {previewItem.introParagraphs.length > 0 ? (
                      previewItem.introParagraphs.map((p, i) => (
                        <p
                          className="text-sm leading-6 text-[#494949]"
                          key={i}
                        >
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
              </section>

              {previewItem.layouts.length > 0 ? (
                <section className="bg-[#F5F2EF] px-6 py-8 sm:px-8 sm:py-10">
                  <div className="grid gap-4 pb-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:items-end md:gap-10">
                    <div className="min-w-0">
                      {previewItem.layoutsEyebrow ? (
                        <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                          {previewItem.layoutsEyebrow}
                        </p>
                      ) : null}
                      {previewItem.layoutsHeading ? (
                        <h4 className="text-2xl font-semibold text-[#292725]">
                          {previewItem.layoutsHeading}
                        </h4>
                      ) : null}
                    </div>
                    {previewItem.layoutsDescription ? (
                      <p className="text-sm leading-6 text-[#494949]">
                        {previewItem.layoutsDescription}
                      </p>
                    ) : null}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {previewItem.layouts.map((layout, i) => (
                      <div className="min-w-0 bg-white" key={layout.id ?? i}>
                        {layout.existingImageUrl ? (
                          <div className="aspect-[17/10] overflow-hidden">
                            <img
                              alt={layout.title}
                              className="size-full object-cover"
                              src={layout.existingImageUrl}
                            />
                          </div>
                        ) : null}
                        <div className="p-4">
                          <span className="block pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#AC2A4E]">
                            {layout.number}
                          </span>
                          <h5 className="text-base font-semibold text-[#292725]">
                            {layout.title}
                          </h5>
                          <p className="mt-1 text-xs leading-5 text-[#494949]">
                            {layout.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {previewItem.designDetails.length > 0 ||
              previewItem.designDetailsImageUrl ? (
                <section className="bg-white px-6 py-8 sm:px-8 sm:py-10">
                  <div className="grid items-center gap-6 sm:grid-cols-2 md:gap-10">
                    {previewItem.designDetailsImageUrl ? (
                      <div className="aspect-[396/313] min-w-0 overflow-hidden">
                        <img
                          alt={
                            previewItem.designDetailsHeading || previewItem.title
                          }
                          className="size-full object-cover"
                          src={previewItem.designDetailsImageUrl}
                        />
                      </div>
                    ) : (
                      <div />
                    )}
                    <div className="min-w-0">
                      {previewItem.designDetailsEyebrow ? (
                        <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                          {previewItem.designDetailsEyebrow}
                        </p>
                      ) : null}
                      {previewItem.designDetailsHeading ? (
                        <h4 className="pb-4 text-2xl font-semibold text-[#292725]">
                          {previewItem.designDetailsHeading}
                        </h4>
                      ) : null}
                      <ul>
                        {previewItem.designDetails.map((d, i) => (
                          <li
                            className="border-t border-[#DEDAD1] py-3 last:pb-0"
                            key={i}
                          >
                            <h5 className="pb-1 text-base font-semibold text-[#292725]">
                              {d.title}
                            </h5>
                            <p className="text-xs leading-5 text-[#494949]">
                              {d.description}
                            </p>
                          </li>
                        ))}
                      </ul>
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
