"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { adminApi, isRecord } from "../../lib/admin-api";
import type { SiteType } from "../../lib/collections";

type ContentStatus = "draft" | "published" | "archived";
type ListMode = "active" | "trash";

type HomeBanner = {
  id: string;
  bannerImageUrl: string;
  displayOrder: number;
  status: ContentStatus;
  deletedAt: string | null;
};

function parseBanners(payload: unknown): HomeBanner[] {
  const banners = isRecord(payload) ? payload.data : undefined;
  if (!Array.isArray(banners)) {
    throw new Error("The home banners API returned an unexpected response.");
  }

  return banners.map((banner) => {
    if (
      !isRecord(banner) ||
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
      bannerImageUrl: banner.bannerImageUrl,
      displayOrder: banner.displayOrder,
      status: banner.status,
      deletedAt: banner.deletedAt,
    };
  });
}

export function HomeBannersManager({ siteType }: { siteType: SiteType }) {
  return (
    <ControlWorkspace>
      {() => <HomeBannersContent siteType={siteType} />}
    </ControlWorkspace>
  );
}

function HomeBannersContent({ siteType }: { siteType: SiteType }) {
  const [banners, setBanners] = useState<HomeBanner[]>([]);
  const [listMode, setListMode] = useState<ListMode>("active");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingBanner, setEditingBanner] = useState<HomeBanner | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [displayOrder, setDisplayOrder] = useState("1");
  const [status, setStatus] = useState<ContentStatus>("draft");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchBanners = useCallback(async () => {
    const path = `/cms/${siteType}/home-banners${listMode === "trash" ? "/deleted" : ""}?page=1&limit=100`;
    return parseBanners(await adminApi(path));
  }, [listMode, siteType]);

  useEffect(() => {
    let active = true;
    void fetchBanners()
      .then((loaded) => {
        if (active) {
          setBanners(loaded);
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
      setBanners(await fetchBanners());
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load home banners.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function openCreateForm() {
    setEditingBanner(null);
    setDisplayOrder("1");
    setStatus("draft");
    setSelectedFile(null);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(banner: HomeBanner) {
    setEditingBanner(banner);
    setDisplayOrder(String(banner.displayOrder));
    setStatus(banner.status);
    setSelectedFile(null);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingBanner(null);
    setSelectedFile(null);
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
    body.set("displayOrder", displayOrder);
    body.set("status", status);
    if (selectedFile) body.set("file", selectedFile);

    try {
      await adminApi(
        editingBanner
          ? `/cms/${siteType}/home-banners/${encodeURIComponent(editingBanner.id)}`
          : `/cms/${siteType}/home-banners`,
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
    if (!window.confirm("Move this home banner to Trash?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/cms/${siteType}/home-banners/${encodeURIComponent(banner.id)}`,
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
        `/cms/${siteType}/home-banners/${encodeURIComponent(banner.id)}/restore`,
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
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
            {siteType} website
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            Home banners
          </h1>
          <p className="mt-2 text-sm text-[#777173]">
            Manage banners displayed on the {siteType} homepage.
          </p>
        </div>
        {listMode === "active" && !isFormOpen ? (
          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8f1f3e] sm:w-auto"
            onClick={openCreateForm}
            type="button"
          >
            <Plus className="size-4" />
            Add banner
          </button>
        ) : null}
      </header>

      <div
        aria-label="Banner list view"
        className={
          isFormOpen
            ? "hidden"
            : "mt-6 inline-flex rounded-md border border-[#e6dfe0] bg-white p-1"
        }
        role="group"
      >
        <button
          aria-pressed={listMode === "active"}
          className={`rounded px-4 py-2 text-sm font-medium ${
            listMode === "active"
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#faf8f8]"
          }`}
          onClick={() => {
            setListMode("active");
            setIsLoading(true);
            setIsFormOpen(false);
          }}
          type="button"
        >
          Active
        </button>
        <button
          aria-pressed={listMode === "trash"}
          className={`inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-medium ${
            listMode === "trash"
              ? "bg-[#f8eef1] text-[#921f40]"
              : "text-[#716a6c] hover:bg-[#faf8f8]"
          }`}
          onClick={() => {
            setListMode("trash");
            setIsLoading(true);
            setIsFormOpen(false);
          }}
          type="button"
        >
          <Trash2 className="size-4" />
          Trash
        </button>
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
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Banner image
              <input
                accept="image/avif,image/jpeg,image/png,image/webp"
                className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
                onChange={(event) =>
                  setSelectedFile(event.target.files?.[0] ?? null)
                }
                required={!editingBanner}
                type="file"
              />
              {editingBanner ? (
                <span className="mt-1 block break-all text-xs font-normal text-[#91888a]">
                  Leave empty to keep the current image:{" "}
                  {editingBanner.bannerImageUrl}
                </span>
              ) : null}
            </label>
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
              <select
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm capitalize"
                onChange={(event) =>
                  setStatus(event.target.value as ContentStatus)
                }
                value={status}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                className="w-full rounded-md border border-[#e6dfe0] px-4 py-2.5 text-sm font-medium sm:w-auto"
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
              <button
                className="w-full rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto"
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
              {banners.length} {listMode === "trash" ? "deleted " : ""}
              banner{banners.length === 1 ? "" : "s"}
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
                    <p className="break-all text-sm font-medium text-[#332e30]">
                      {banner.bannerImageUrl}
                    </p>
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
                      <td
                        className="max-w-0 truncate px-5 py-4 font-medium text-[#332e30]"
                        title={banner.bannerImageUrl}
                      >
                        {banner.bannerImageUrl}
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
          </>
        )}
      </section>
    </>
  );
}
