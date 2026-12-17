"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Pencil, RotateCcw, Tag, Trash2, X } from "lucide-react";
import {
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
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import { useConfirm } from "../../components/ControlConfirmDialog";
import { adminApi, isRecord } from "../../lib/admin-api";

export type BlogCategoryItem = {
  id: string;
  name: string;
  status: ContentStatus;
};

type CategoryForm = {
  name: string;
  status: ContentStatus;
};

const emptyForm: CategoryForm = {
  name: "",
  status: "published",
};

function mapCategory(entry: Record<string, unknown>): BlogCategoryItem {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    name: typeof entry.name === "string" ? entry.name : "",
    status:
      entry.status === "draft" || entry.status === "archived"
        ? entry.status
        : "published",
  };
}

export function BlogCategoriesSection({
  onCategoriesChanged,
  tabsSlot,
}: {
  onCategoriesChanged?: () => void;
  tabsSlot?: ReactNode;
}) {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<BlogCategoryItem | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchCategories = useCallback(async () => {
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
        ? `/blog-categories/deleted?${query.toString()}`
        : `/blog-categories?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "blog categories",
      mapCategory,
    );
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchCategories();
      setCategories(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load blog categories.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchCategories]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setForm({ ...emptyForm });
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      const found = categories.find((item) => item.id === editId);
      if (found) {
        setEditingItem(found);
        setForm({ name: found.name, status: found.status });
        return;
      }
      if (!isLoading) {
        void adminApi(`/blog-categories/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapCategory(res.data);
              setEditingItem(loaded);
              setForm({ name: loaded.name, status: loaded.status });
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Could not load blog category.",
            );
          });
      }
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, categories, editId, editingItem, isLoading]);

  function openEdit(item: BlogCategoryItem) {
    setEditingItem(item);
    setForm({ name: item.name, status: item.status });
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ tab: "categories", action: "edit", id: item.id });
  }

  function closeEditor() {
    setEditingItem(null);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const payload = {
      name: form.name.trim(),
      status: form.status,
    };

    try {
      if (editingItem) {
        await adminApi(`/blog-categories/${editingItem.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Blog category updated successfully.");
      } else {
        await adminApi("/blog-categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Blog category created successfully.");
      }
      closeEditor();
      await loadCategories();
      onCategoriesChanged?.();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save blog category.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: BlogCategoryItem) {
    if (!(await confirm(`Move category "${item.name}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/blog-categories/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Blog category moved to Trash.");
      await loadCategories();
      onCategoriesChanged?.();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete blog category.",
      );
    }
  }

  async function handleRestore(item: BlogCategoryItem) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/blog-categories/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Blog category restored successfully.");
      await loadCategories();
      onCategoriesChanged?.();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore blog category.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      {!isFormOpen ? (
        <ListControlsRow>
          <div className="order-1 flex w-full flex-wrap items-center justify-between gap-2 xl:w-auto xl:shrink-0 xl:justify-start">
            {tabsSlot}
            <ListModeToggle
              label="Blog categories list view"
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
          </div>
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
            searchPlaceholder="Search categories..."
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
                {editingItem ? "Edit blog category" : "Create blog category"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Categories can be linked when creating or editing blog posts.
              </p>
            </div>
            <button
              aria-label="Close form"
              className="grid size-9 shrink-0 place-items-center rounded-md text-[#8b8285] hover:bg-[#f8f5f5]"
              onClick={closeEditor}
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
              Category name
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={100}
                onChange={(e) =>
                  setForm((c) => ({ ...c, name: e.target.value }))
                }
                placeholder="e.g. Interior Architecture"
                required
                value={form.name}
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
                onClick={closeEditor}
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
                    : "Create category"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Blog categories"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}categor
                {total === 1 ? "y" : "ies"}
              </p>
            </div>
            <Tag className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading blog categories...
            </p>
          ) : categories.length === 0 ? (
            <EmptyListState
              icon={<Tag className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No blog categories found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {categories.map((item) => (
                  <article
                    className="flex items-center justify-between gap-3 p-4"
                    key={item.id}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#332e30]">
                        {item.name}
                      </p>
                      <div className="mt-1.5">
                        <StatusBadge status={item.status} />
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {listMode === "trash" ? (
                        <button
                          aria-label={`Restore ${item.name}`}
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
                            aria-label={`Edit ${item.name}`}
                            className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                            onClick={() => openEdit(item)}
                            type="button"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            aria-label={`Move ${item.name} to Trash`}
                            className="grid size-9 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                            onClick={() => void handleDelete(item)}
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
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left">
                  <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                    <tr>
                      <th className="px-4 py-3" scope="col">
                        Name
                      </th>
                      <th className="px-3 py-3" scope="col">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right" scope="col">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb] text-sm">
                    {categories.map((item) => (
                      <tr className="align-middle" key={item.id}>
                        <th
                          className="px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.name}
                        </th>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.name}`}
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
                                  aria-label={`Edit ${item.name}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEdit(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.name} to Trash`}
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
    </>
  );
}
