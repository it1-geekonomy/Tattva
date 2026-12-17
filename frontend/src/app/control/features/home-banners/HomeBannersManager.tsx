"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  Image as ImageIcon,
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
import { ImageUploadField } from "../../components/ImageUploadField";
import {
  ListControlsRow,
  ListFilterBar,
  PaginationFooter,
  parsePaginatedPayload,
  useCmsRouteParams,
} from "../../components/CmsCollectionShell";
import { adminApi, isRecord } from "../../lib/admin-api";
import type { SiteType } from "../../lib/collections";

type ContentStatus = "draft" | "published" | "archived";
type ListMode = "active" | "trash";

type HomeBanner = {
  id: string;
  siteType?: SiteType;
  bannerImageUrl: string;
  displayOrder: number;
  status: ContentStatus;
  deletedAt: string | null;
};

function mapBanner(banner: Record<string, unknown>): HomeBanner {
  if (
    typeof banner.id !== "string" ||
    typeof banner.bannerImageUrl !== "string" ||
    typeof banner.displayOrder !== "number" ||
    (banner.status !== "draft" &&
      banner.status !== "published" &&
      banner.status !== "archived") ||
    (typeof banner.deletedAt !== "string" && banner.deletedAt !== null)
  ) {
    throw new Error("The home banners API returned an incomplete record.");
  }

  return {
    id: banner.id,
    siteType:
      banner.siteType === "premium" || banner.siteType === "modular"
        ? banner.siteType
        : undefined,
    bannerImageUrl: banner.bannerImageUrl,
    displayOrder: banner.displayOrder,
    status: banner.status,
    deletedAt: banner.deletedAt,
  };
}

function BannerThumbnail({
  banner,
  className,
}: {
  banner: HomeBanner;
  className: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-md border border-[#e7e1e2] bg-[#faf8f8] ${className}`}
    >
      <img
        alt={`Home banner ${banner.displayOrder}`}
        className="size-full object-cover"
        loading="lazy"
        src={banner.bannerImageUrl}
      />
    </div>
  );
}

export function HomeBannersManager({ siteType }: { siteType: SiteType }) {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <HomeBannersContent siteType={siteType} />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function HomeBannersContent({ siteType }: { siteType: SiteType }) {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [banners, setBanners] = useState<HomeBanner[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingBanner, setEditingBanner] = useState<HomeBanner | null>(null);
  const [displayOrder, setDisplayOrder] = useState("1");
  const [status, setStatus] = useState<ContentStatus>("draft");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchBanners = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (listMode === "active") {
      query.set("siteType", siteType);
      if (statusFilter) {
        query.set("status", statusFilter);
      }
    }
    const path =
      listMode === "trash"
        ? `/home-banners/deleted?${query.toString()}`
        : `/home-banners?${query.toString()}`;
    const result = parsePaginatedPayload(
      await adminApi(path),
      "home banners",
      mapBanner,
    );
    if (listMode === "trash") {
      const filtered = result.items.filter(
        (item) => !item.siteType || item.siteType === siteType,
      );
      return {
        ...result,
        items: filtered,
        total: filtered.length,
      };
    }
    return result;
  }, [listMode, page, siteType, statusFilter]);

  useEffect(() => {
    let active = true;
    void fetchBanners()
      .then((loaded) => {
        if (active) {
          setBanners(loaded.items);
          setTotal(loaded.total);
          setTotalPages(loaded.totalPages);
          setErrorMessage("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load home banners.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchBanners]);

  async function refreshBanners() {
    setIsLoading(true);
    try {
      const loaded = await fetchBanners();
      setBanners(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load home banners.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (action === "create") {
      setEditingBanner(null);
      setDisplayOrder("1");
      setStatus("draft");
      setSelectedFile(null);
      setRemoveExistingImage(false);
      return;
    }
    if (action === "edit" && editId) {
      if (editingBanner?.id === editId) return;
      const found = banners.find((item) => item.id === editId);
      if (found) {
        setEditingBanner(found);
        setDisplayOrder(String(found.displayOrder));
        setStatus(found.status);
        setSelectedFile(null);
        setRemoveExistingImage(false);
        return;
      }
      if (!isLoading) {
        void adminApi(`/home-banners/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapBanner(res.data);
              setEditingBanner(loaded);
              setDisplayOrder(String(loaded.displayOrder));
              setStatus(loaded.status);
              setSelectedFile(null);
              setRemoveExistingImage(false);
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Could not load home banner.",
            );
          });
      }
    } else if (editingBanner) {
      setEditingBanner(null);
    }
  }, [action, banners, editId, editingBanner, isLoading]);

  function openCreateForm() {
    setEditingBanner(null);
    setDisplayOrder("1");
    setStatus("draft");
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(banner: HomeBanner) {
    setEditingBanner(banner);
    setDisplayOrder(String(banner.displayOrder));
    setStatus(banner.status);
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: banner.id });
  }

  function closeForm() {
    setEditingBanner(null);
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingBanner && !selectedFile) {
      setErrorMessage("Choose an image for this banner.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    const body = new FormData();
    body.set("siteType", siteType);
    body.set("displayOrder", displayOrder);
    body.set("status", status);
    if (selectedFile) body.set("file", selectedFile);

    try {
      await adminApi(
        editingBanner
          ? `/home-banners/${encodeURIComponent(editingBanner.id)}`
          : "/home-banners",
        {
          method: editingBanner ? "PATCH" : "POST",
          body,
        },
      );
      setSuccessMessage(
        editingBanner
          ? "Home banner updated successfully."
          : "Home banner created successfully.",
      );
      closeForm();
      await refreshBanners();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save this banner.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteBanner(banner: HomeBanner) {
    if (!(await confirm("Move this home banner to Trash?"))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/home-banners/${encodeURIComponent(banner.id)}`,
        { method: "DELETE" },
      );
      setSuccessMessage("Home banner moved to Trash.");
      await refreshBanners();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete this banner.",
      );
    }
  }

  async function restoreBanner(banner: HomeBanner) {
    setRestoringId(banner.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/home-banners/${encodeURIComponent(banner.id)}/restore`,
        { method: "PATCH" },
      );
      setSuccessMessage("Home banner restored successfully.");
      await refreshBanners();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore this banner.",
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
            Home banners
          </h1>
          {listMode === "active" && !isFormOpen ? (
            <button
              className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="size-4" />
              Add banner
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Manage banners displayed on the {siteType} homepage.
        </p>
      </header>

      <ListControlsRow hidden={isFormOpen}>
        <div
          aria-label="Banner list view"
          className="order-1 inline-flex w-auto self-start rounded-md border border-[#e6dfe0] bg-white p-1"
          role="group"
        >
        <button
          aria-pressed={listMode === "active"}
          className={`inline-flex items-center justify-center rounded px-4 py-2 text-sm font-medium ${
            listMode === "active"
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#faf8f8]"
          }`}
          onClick={() => {
            setPage(1);
            setIsLoading(true);
            setQueryParams({ mode: null, action: null, id: null });
          }}
          type="button"
        >
          Active
        </button>
        <button
          aria-pressed={listMode === "trash"}
          className={`inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium ${
            listMode === "trash"
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#faf8f8]"
          }`}
          onClick={() => {
            setPage(1);
            setIsLoading(true);
            setQueryParams({ mode: "trash", action: null, id: null });
          }}
          type="button"
        >
          <Trash2 className="size-4" />
          Trash
        </button>
      </div>

        <ListFilterBar
          hidden={listMode === "trash"}
          onStatusChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          status={statusFilter}
        />
      </ListControlsRow>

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
                {editingBanner ? "Edit banner" : "Create banner"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                The website scope is set automatically from this page.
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
            key={editingBanner?.id ?? "new"}
            onSubmit={handleSubmit}
          >
            <ImageUploadField
              className="sm:col-span-2"
              existingUrl={editingBanner?.bannerImageUrl ?? null}
              file={selectedFile}
              isRemoved={removeExistingImage}
              label="Banner image"
              onFileChange={setSelectedFile}
              onRemoveExistingChange={setRemoveExistingImage}
              required={!editingBanner || removeExistingImage}
            />
            <label className="text-sm font-medium text-[#383234]">
              Display order
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                min={1}
                onChange={(event) => setDisplayOrder(event.target.value)}
                required
                type="number"
                value={displayOrder}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Status
              <ControlSelect
                ariaLabel="Status"
                className="mt-2"
                onChange={(nextValue) =>
                  setStatus(nextValue as ContentStatus)
                }
                options={CONTENT_STATUS_OPTIONS}
                value={status}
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
                  : editingBanner
                    ? "Save changes"
                    : "Create banner"}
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
              {listMode === "trash" ? "Trash" : "Home banners"}
            </h2>
            <p className="mt-1 text-xs text-[#8b8285]">
              {total} {listMode === "trash" ? "deleted " : ""}
              banner{total === 1 ? "" : "s"}
            </p>
          </div>
          <ImageIcon aria-hidden="true" className="size-5 text-[#8b8285]" />
        </div>
        {isLoading ? (
          <p
            className="px-5 py-10 text-center text-sm text-[#777173]"
            role="status"
          >
            Loading banners...
          </p>
        ) : banners.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <ImageIcon
              aria-hidden="true"
              className="mx-auto size-8 text-[#b8aeb0]"
            />
            <p className="mt-3 text-sm font-medium text-[#554d4f]">
              {listMode === "trash" ? "Trash is empty" : "No banners found"}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#f0ebeb] xl:hidden">
              {banners.map((banner) => (
                <article
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                  key={banner.id}
                >
                  <div className="min-w-0 flex-1">
                    <BannerThumbnail
                      banner={banner}
                      className="h-24 w-full sm:h-16 sm:w-28"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#82797b]">
                      <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 font-medium capitalize text-[#921f40]">
                        {banner.status}
                      </span>
                      <span>Order {banner.displayOrder}</span>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-[#f5f1f1] pt-2 sm:border-0 sm:pt-0">
                    {listMode === "trash" ? (
                      <button
                        aria-label="Restore banner"
                        className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                        disabled={restoringId === banner.id}
                        onClick={() => void restoreBanner(banner)}
                        type="button"
                      >
                        <RotateCcw className="size-4" />
                        {restoringId === banner.id ? "Restoring..." : "Restore"}
                      </button>
                    ) : (
                      <>
                        <button
                          aria-label="Edit banner"
                          className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                          onClick={() => openEditForm(banner)}
                          type="button"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          aria-label="Move banner to Trash"
                          className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                          onClick={() => void deleteBanner(banner)}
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
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#f8eef1] text-xs uppercase tracking-wide text-[#921f40]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Banner image</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebeb]">
                  {banners.map((banner) => (
                    <tr className="text-[#554d4f]" key={banner.id}>
                      <td className="px-5 py-3">
                        <BannerThumbnail
                          banner={banner}
                          className="h-16 w-32"
                        />
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 text-xs font-medium capitalize text-[#921f40]">
                          {banner.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">{banner.displayOrder}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          {listMode === "trash" ? (
                            <button
                              aria-label="Restore banner"
                              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                              disabled={restoringId === banner.id}
                              onClick={() => void restoreBanner(banner)}
                              type="button"
                            >
                              <RotateCcw className="size-4" />
                              {restoringId === banner.id
                                ? "Restoring..."
                                : "Restore"}
                            </button>
                          ) : (
                            <>
                              <button
                                aria-label="Edit banner"
                                className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                onClick={() => openEditForm(banner)}
                                type="button"
                              >
                                <Pencil className="size-4" />
                              </button>
                              <button
                                aria-label="Move banner to Trash"
                                className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                                onClick={() => void deleteBanner(banner)}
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
    </>
  );
}
