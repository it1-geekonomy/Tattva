"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Image as ImageIcon, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import { ImageUploadField } from "../../components/ImageUploadField";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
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
import { adminApi, isRecord } from "../../lib/admin-api";

export type TeamOverview = {
  id: string;
  heading: string;
  description: string;
  groupImageUrl: string | null;
  status: ContentStatus;
};

type TeamOverviewForm = {
  heading: string;
  description: string;
  status: ContentStatus;
};

const emptyForm: TeamOverviewForm = {
  heading: "",
  description: "",
  status: "draft",
};

function mapTeamOverview(entry: Record<string, unknown>): TeamOverview {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    heading: typeof entry.heading === "string" ? entry.heading : "",
    description:
      typeof entry.description === "string" ? entry.description : "",
    groupImageUrl:
      typeof entry.groupImageUrl === "string" ? entry.groupImageUrl : null,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function TeamOverviewSection({ tabsSlot }: { tabsSlot?: ReactNode }) {
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [items, setItems] = useState<TeamOverview[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const confirm = useConfirm();
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<TeamOverview | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<TeamOverviewForm>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchOverview = useCallback(async () => {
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
        ? `/team-overview/deleted?${query.toString()}`
        : `/team-overview?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "team overview",
      mapTeamOverview,
    );
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchOverview();
      setItems(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load team overview.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchOverview]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setForm({ ...emptyForm });
      setSelectedFile(null);
      setRemoveExistingImage(false);
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      const found = items.find((item) => item.id === editId);
      if (found) {
        setEditingItem(found);
        setForm({
          heading: found.heading,
          description: found.description,
          status: found.status,
        });
        setSelectedFile(null);
        setRemoveExistingImage(false);
        return;
      }
      if (!isLoading) {
        void adminApi(`/team-overview/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapTeamOverview(res.data);
              setEditingItem(loaded);
              setForm({
                heading: loaded.heading,
                description: loaded.description,
                status: loaded.status,
              });
              setSelectedFile(null);
              setRemoveExistingImage(false);
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Could not load team overview.",
            );
          });
      }
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, editId, editingItem, isLoading, items]);

  function openEdit(item: TeamOverview) {
    setEditingItem(item);
    setForm({
      heading: item.heading,
      description: item.description,
      status: item.status,
    });
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ tab: "overview", action: "edit", id: item.id });
  }

  function closeEditor() {
    setEditingItem(null);
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const body = new FormData();
    if (form.heading.trim()) body.set("heading", form.heading.trim());
    if (form.description.trim()) {
      body.set("description", form.description.trim());
    }
    body.set("status", form.status);
    if (selectedFile) {
      body.set("file", selectedFile);
    } else if (editingItem && removeExistingImage) {
      body.set("removeImage", "true");
    }

    try {
      if (editingItem) {
        await adminApi(`/team-overview/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Team overview updated successfully.");
      } else {
        await adminApi("/team-overview", {
          method: "POST",
          body,
        });
        setSuccessMessage("Team overview created successfully.");
      }
      closeEditor();
      await loadOverview();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save team overview.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: TeamOverview) {
    if (!(await confirm("Move this team overview to Trash?"))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/team-overview/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Team overview moved to Trash.");
      await loadOverview();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete team overview.",
      );
    }
  }

  async function handleRestore(item: TeamOverview) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/team-overview/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Team overview restored successfully.");
      await loadOverview();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore team overview.",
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
              label="Team overview list view"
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
            searchPlaceholder="Search team overview..."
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
                {editingItem ? "Edit team overview" : "Create team overview"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Upload the full team photo with heading and description.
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
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Heading
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, heading: e.target.value }))
                }
                placeholder="e.g. Meet the Team Behind Your Experience."
                value={form.heading}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Description
              <textarea
                className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, description: e.target.value }))
                }
                placeholder="Our experience centre team is here to guide you..."
                value={form.description}
              />
            </label>
            <ImageUploadField
              className="sm:col-span-2"
              existingUrl={editingItem?.groupImageUrl ?? null}
              file={selectedFile}
              isRemoved={removeExistingImage}
              label="Team group image"
              onFileChange={setSelectedFile}
              onRemoveExistingChange={setRemoveExistingImage}
            />
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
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
                    : "Create overview"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Team overview"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}overview entr
                {total === 1 ? "y" : "ies"}
              </p>
            </div>
            <ImageIcon className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading team overview...
            </p>
          ) : items.length === 0 ? (
            <EmptyListState
              icon={<ImageIcon className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No team overview found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {items.map((item) => (
                  <article className="space-y-3 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-[#332e30]">
                          {item.heading || "—"}
                        </p>
                        <p className="mt-1.5 line-clamp-2 break-words text-sm text-[#716a6c]">
                          {item.description || "—"}
                        </p>
                        <div className="mt-2">
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.heading || "team overview"}`}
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
                              aria-label={`Edit ${item.heading || "team overview"}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEdit(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.heading || "team overview"} to Trash`}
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
                        Heading
                      </th>
                      <th
                        className="hidden w-[40%] px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Description
                      </th>
                      <th className="w-[14%] px-3 py-3" scope="col">
                        Status
                      </th>
                      <th className="w-[12%] px-4 py-3 text-right" scope="col">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb] text-sm">
                    {items.map((item) => (
                      <tr className="align-top" key={item.id}>
                        <th
                          className="break-words px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.heading || "—"}
                        </th>
                        <td className="hidden px-4 py-4 sm:table-cell">
                          <p className="line-clamp-2 break-words text-[#716a6c]">
                            {item.description || "—"}
                          </p>
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.heading || "team overview"}`}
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
                                  aria-label={`Edit ${item.heading || "team overview"}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEdit(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.heading || "team overview"} to Trash`}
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
