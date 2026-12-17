"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Eye, Pencil, RotateCcw, Settings, Trash2, X } from "lucide-react";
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

type PremiumService = {
  id: string;
  title: string;
  slug: string;
  description: string;
  cardImageUrl: string | null;
  cardImageAlt: string;
  iconUrl: string | null;
  iconAlt: string;
  intro: string;
  galleryImage1Url: string | null;
  galleryImage1Alt: string;
  galleryImage2Url: string | null;
  galleryImage2Alt: string;
  approachEyebrow: string;
  approachHeading: string;
  approachBody: string;
  includedEyebrow: string;
  includedHeading: string;
  includedBody: string;
  displayOrder: number;
  status: ContentStatus;
};

type PremiumServiceForm = {
  title: string;
  slug: string;
  description: string;
  cardImageAlt: string;
  iconAlt: string;
  intro: string;
  galleryImage1Alt: string;
  galleryImage2Alt: string;
  approachEyebrow: string;
  approachHeading: string;
  approachBody: string;
  includedEyebrow: string;
  includedHeading: string;
  includedBody: string;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: PremiumServiceForm = {
  title: "",
  slug: "",
  description: "",
  cardImageAlt: "",
  iconAlt: "",
  intro: "",
  galleryImage1Alt: "",
  galleryImage2Alt: "",
  approachEyebrow: "Our Approach",
  approachHeading: "",
  approachBody: "",
  includedEyebrow: "What's Included",
  includedHeading: "",
  includedBody: "",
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

function mapPremiumService(entry: Record<string, unknown>): PremiumService {
  return {
    id: str(entry.id),
    title: str(entry.title),
    slug: str(entry.slug),
    description: str(entry.description),
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    cardImageAlt: str(entry.cardImageAlt),
    iconUrl: typeof entry.iconUrl === "string" ? entry.iconUrl : null,
    iconAlt: str(entry.iconAlt),
    intro: str(entry.intro),
    galleryImage1Url:
      typeof entry.galleryImage1Url === "string"
        ? entry.galleryImage1Url
        : null,
    galleryImage1Alt: str(entry.galleryImage1Alt),
    galleryImage2Url:
      typeof entry.galleryImage2Url === "string"
        ? entry.galleryImage2Url
        : null,
    galleryImage2Alt: str(entry.galleryImage2Alt),
    approachEyebrow: str(entry.approachEyebrow),
    approachHeading: str(entry.approachHeading),
    approachBody: str(entry.approachBody),
    includedEyebrow: str(entry.includedEyebrow),
    includedHeading: str(entry.includedHeading),
    includedBody: str(entry.includedBody),
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

function toForm(item: PremiumService): PremiumServiceForm {
  return {
    title: item.title,
    slug: item.slug,
    description: item.description,
    cardImageAlt: item.cardImageAlt,
    iconAlt: item.iconAlt,
    intro: item.intro,
    galleryImage1Alt: item.galleryImage1Alt,
    galleryImage2Alt: item.galleryImage2Alt,
    approachEyebrow: item.approachEyebrow || "Our Approach",
    approachHeading: item.approachHeading,
    approachBody: item.approachBody,
    includedEyebrow: item.includedEyebrow || "What's Included",
    includedHeading: item.includedHeading,
    includedBody: item.includedBody,
    displayOrder: String(item.displayOrder),
    status: item.status,
  };
}

export function PremiumServicesManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <PremiumServicesContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function PremiumServicesContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [services, setServices] = useState<PremiumService[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<PremiumService | null>(null);
  const [previewItem, setPreviewItem] = useState<PremiumService | null>(null);
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<PremiumServiceForm>(emptyForm);

  const [cardImage, setCardImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [iconImage, setIconImage] = useState<File | null>(null);
  const [removeIconImage, setRemoveIconImage] = useState(false);
  const [galleryImage1, setGalleryImage1] = useState<File | null>(null);
  const [removeGalleryImage1, setRemoveGalleryImage1] = useState(false);
  const [galleryImage2, setGalleryImage2] = useState<File | null>(null);
  const [removeGalleryImage2, setRemoveGalleryImage2] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const resetFiles = useCallback(() => {
    setCardImage(null);
    setRemoveCardImage(false);
    setIconImage(null);
    setRemoveIconImage(false);
    setGalleryImage1(null);
    setRemoveGalleryImage1(false);
    setGalleryImage2(null);
    setRemoveGalleryImage2(false);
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
        ? `/premium-services/deleted?${query.toString()}`
        : `/premium-services?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "premium services",
      mapPremiumService,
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
          : "Could not load premium services.",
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
      resetFiles();
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      let cancelled = false;
      void adminApi(`/premium-services/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapPremiumService(res.data);
            setEditingItem(loaded);
            setIsSlugManual(true);
            setForm(toForm(loaded));
            resetFiles();
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load premium service.",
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
    resetFiles();
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: PremiumService) {
    setEditingItem(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  async function openPreview(id: string) {
    try {
      const res = await adminApi(`/premium-services/${encodeURIComponent(id)}`);
      if (isRecord(res) && isRecord(res.data)) {
        setPreviewItem(mapPremiumService(res.data));
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load premium service.",
      );
    }
  }

  function closeForm() {
    setEditingItem(null);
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
    body.set("intro", form.intro.trim());
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    body.set("status", form.status);

    const optionalFields = [
      ["approachEyebrow", form.approachEyebrow],
      ["approachHeading", form.approachHeading],
      ["approachBody", form.approachBody],
      ["includedEyebrow", form.includedEyebrow],
      ["includedHeading", form.includedHeading],
      ["includedBody", form.includedBody],
    ] as const;

    for (const [key, val] of optionalFields) {
      if (val.trim() || editingItem) {
        body.set(key, val.trim());
      }
    }

    if (cardImage) body.set("cardImage", cardImage);
    if (iconImage) {
      body.set("iconImage", iconImage);
    } else if (editingItem && removeIconImage) {
      body.set("removeIconImage", "true");
    }
    if (galleryImage1) {
      body.set("galleryImage1", galleryImage1);
    } else if (editingItem && removeGalleryImage1) {
      body.set("removeGalleryImage1", "true");
    }
    if (galleryImage2) {
      body.set("galleryImage2", galleryImage2);
    } else if (editingItem && removeGalleryImage2) {
      body.set("removeGalleryImage2", "true");
    }

    try {
      if (editingItem) {
        await adminApi(`/premium-services/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Premium service updated successfully.");
      } else {
        await adminApi("/premium-services", { method: "POST", body });
        setSuccessMessage("Premium service created successfully.");
      }
      closeForm();
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save premium service.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: PremiumService) {
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/premium-services/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Premium service moved to Trash.");
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete premium service.",
      );
    }
  }

  async function handleRestore(item: PremiumService) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/premium-services/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Premium service restored successfully.");
      await loadServices();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore premium service.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add service"
        description="Manage services and detail pages shown on the Premium website."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Services"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Premium services list view"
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
                {editingItem ? "Edit premium service" : "Create premium service"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure the service card, detail intro, gallery images,
                approach, and included sections.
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
              existingUrl={editingItem?.iconUrl ?? null}
              file={iconImage}
              isRemoved={removeIconImage}
              label="Card icon (optional)"
              onFileChange={setIconImage}
              onRemoveExistingChange={setRemoveIconImage}
            />

            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Detail intro
              <textarea
                className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, intro: e.target.value }))
                }
                required
                value={form.intro}
              />
            </label>

            <ImageUploadField
              existingUrl={editingItem?.galleryImage1Url ?? null}
              file={galleryImage1}
              isRemoved={removeGalleryImage1}
              label="Detail gallery image 1 (optional)"
              onFileChange={setGalleryImage1}
              onRemoveExistingChange={setRemoveGalleryImage1}
            />
            <ImageUploadField
              existingUrl={editingItem?.galleryImage2Url ?? null}
              file={galleryImage2}
              isRemoved={removeGalleryImage2}
              label="Detail gallery image 2 (optional)"
              onFileChange={setGalleryImage2}
              onRemoveExistingChange={setRemoveGalleryImage2}
            />

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#921f40] sm:col-span-2">
                Our Approach section
              </p>
              <label className="text-sm font-medium text-[#383234]">
                Eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, approachEyebrow: e.target.value }))
                  }
                  value={form.approachEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, approachHeading: e.target.value }))
                  }
                  value={form.approachHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Body
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, approachBody: e.target.value }))
                  }
                  value={form.approachBody}
                />
              </label>
            </div>

            <div className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:col-span-2 sm:grid-cols-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#921f40] sm:col-span-2">
                What&apos;s Included section
              </p>
              <label className="text-sm font-medium text-[#383234]">
                Eyebrow
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={100}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, includedEyebrow: e.target.value }))
                  }
                  value={form.includedEyebrow}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Heading
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  maxLength={255}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, includedHeading: e.target.value }))
                  }
                  value={form.includedHeading}
                />
              </label>
              <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                Body
                <textarea
                  className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm leading-6"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, includedBody: e.target.value }))
                  }
                  value={form.includedBody}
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ac2a4e]">
                  Premium service preview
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

            <div className="space-y-10 bg-white p-6 sm:p-8">
              <section className="grid gap-6 border-b border-[#DEDAD1] pb-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-10">
                <div className="min-w-0">
                  <h4 className="text-2xl font-semibold leading-tight text-[#292725] sm:text-3xl">
                    {previewItem.title}
                  </h4>
                </div>
                <div className="min-w-0 md:border-l md:border-[#DEDAD1] md:pl-8">
                  <p className="text-sm leading-6 text-[#494949]">
                    {previewItem.intro || previewItem.description}
                  </p>
                </div>
              </section>

              {previewItem.galleryImage1Url || previewItem.galleryImage2Url ? (
                <section className="grid gap-4 sm:grid-cols-2">
                  {previewItem.galleryImage1Url ? (
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        alt={previewItem.title}
                        className="size-full object-cover"
                        src={previewItem.galleryImage1Url}
                      />
                    </div>
                  ) : null}
                  {previewItem.galleryImage2Url ? (
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        alt={previewItem.title}
                        className="size-full object-cover"
                        src={previewItem.galleryImage2Url}
                      />
                    </div>
                  ) : null}
                </section>
              ) : null}

              {previewItem.approachHeading || previewItem.approachBody ? (
                <section className="grid gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10">
                  <div className="min-w-0">
                    {previewItem.approachEyebrow ? (
                      <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                        {previewItem.approachEyebrow}
                      </p>
                    ) : null}
                    {previewItem.approachHeading ? (
                      <h5 className="text-xl font-semibold leading-snug text-[#292725] sm:text-2xl">
                        {previewItem.approachHeading}
                      </h5>
                    ) : null}
                  </div>
                  {previewItem.approachBody ? (
                    <p className="text-sm leading-6 text-[#494949]">
                      {previewItem.approachBody}
                    </p>
                  ) : null}
                </section>
              ) : null}

              {previewItem.includedHeading || previewItem.includedBody ? (
                <section className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10">
                    <div className="min-w-0">
                      {previewItem.includedEyebrow ? (
                        <p className="pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AC2A4E]">
                          {previewItem.includedEyebrow}
                        </p>
                      ) : null}
                      {previewItem.includedHeading ? (
                        <h5 className="text-xl font-semibold leading-snug text-[#292725] sm:text-2xl">
                          {previewItem.includedHeading}
                        </h5>
                      ) : null}
                    </div>
                    {previewItem.includedBody ? (
                      <p className="text-sm leading-6 text-[#494949]">
                        {previewItem.includedBody}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-2 border border-[#292725] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#292725]">
                      Work With Us →
                    </span>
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
