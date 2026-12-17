"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { BarChart3, Pencil, RotateCcw, Trash2, X } from "lucide-react";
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
import { adminApi, isRecord } from "../../lib/admin-api";

type StatType = "home" | "about";

type HomeStat = {
  id: string;
  type: StatType;
  statValue: string;
  label: string;
  description: string;
  displayOrder: number;
  status: ContentStatus;
};

type StatForm = {
  type: StatType;
  statValue: string;
  label: string;
  description: string;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: StatForm = {
  type: "home",
  statValue: "",
  label: "",
  description: "",
  displayOrder: "1",
  status: "draft",
};

function mapStat(entry: Record<string, unknown>): HomeStat {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    type: entry.type === "about" ? "about" : "home",
    statValue: typeof entry.statValue === "string" ? entry.statValue : "",
    label: typeof entry.label === "string" ? entry.label : "",
    description:
      typeof entry.description === "string" ? entry.description : "",
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function StatsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <StatsManagerContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function StatsManagerContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [items, setItems] = useState<HomeStat[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<HomeStat | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<StatForm>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchStats = useCallback(async () => {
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
        ? `/home-stats/deleted?${query.toString()}`
        : `/home-stats?${query.toString()}`;
    return parsePaginatedPayload(await adminApi(path), "stats", mapStat);
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchStats();
      setItems(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load stats.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchStats]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setForm({ ...emptyForm, displayOrder: String(total + 1) });
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      const found = items.find((item) => item.id === editId);
      if (found) {
        setEditingItem(found);
        setForm({
          type: found.type,
          statValue: found.statValue,
          label: found.label,
          description: found.description,
          displayOrder: String(found.displayOrder),
          status: found.status,
        });
        return;
      }
      if (!isLoading) {
        void adminApi(`/home-stats/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapStat(res.data);
              setEditingItem(loaded);
              setForm({
                type: loaded.type,
                statValue: loaded.statValue,
                label: loaded.label,
                description: loaded.description,
                displayOrder: String(loaded.displayOrder),
                status: loaded.status,
              });
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error ? error.message : "Could not load stat.",
            );
          });
      }
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, editId, editingItem, isLoading, items, total]);

  function openCreateForm() {
    setEditingItem(null);
    setForm({ ...emptyForm, displayOrder: String(total + 1) });
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: HomeStat) {
    setEditingItem(item);
    setForm({
      type: item.type,
      statValue: item.statValue,
      label: item.label,
      description: item.description,
      displayOrder: String(item.displayOrder),
      status: item.status,
    });
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  function closeForm() {
    setEditingItem(null);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const payload = {
      type: form.type,
      statValue: form.statValue.trim(),
      label: form.label.trim(),
      ...(form.description.trim()
        ? { description: form.description.trim() }
        : {}),
      displayOrder: Number(form.displayOrder) || 1,
      status: form.status,
    };

    try {
      if (editingItem) {
        await adminApi(`/home-stats/${editingItem.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Stat updated successfully.");
      } else {
        await adminApi("/home-stats", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Stat created successfully.");
      }
      closeForm();
      await loadStats();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save stat.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: HomeStat) {
    if (!(await confirm(`Move "${item.label}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/home-stats/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Stat moved to Trash.");
      await loadStats();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete stat.",
      );
    }
  }

  async function handleRestore(item: HomeStat) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/home-stats/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Stat restored successfully.");
      await loadStats();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not restore stat.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add stat"
        description="Manage key statistics shown on the Premium website."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Stats"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Stats list view"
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
            searchPlaceholder="Search stats..."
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
                {editingItem ? "Edit stat" : "Create stat"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Configure a counter value and label for the Premium website.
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
              Stat value
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={20}
                onChange={(e) =>
                  setForm((c) => ({ ...c, statValue: e.target.value }))
                }
                placeholder="e.g. 250+"
                required
                value={form.statValue}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Label
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={150}
                onChange={(e) =>
                  setForm((c) => ({ ...c, label: e.target.value }))
                }
                placeholder="e.g. Projects Delivered"
                required
                value={form.label}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Description (optional)
              <textarea
                className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, description: e.target.value }))
                }
                value={form.description}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Section type
              <ControlSelect
                ariaLabel="Section type"
                className="mt-2"
                onChange={(nextValue) =>
                  setForm((c) => ({
                    ...c,
                    type: nextValue as StatType,
                  }))
                }
                options={[
                  { value: "home", label: "Home" },
                  { value: "about", label: "About" },
                ]}
                value={form.type}
              />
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
                    : "Create stat"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Stats"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}stat
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <BarChart3 className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading stats...
            </p>
          ) : items.length === 0 ? (
            <EmptyListState
              icon={<BarChart3 className="size-8" />}
              message={
                listMode === "trash" ? "Trash is empty" : "No stats found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {items.map((item) => (
                  <article className="space-y-2 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#332e30]">
                          {item.statValue}{" "}
                          <span className="font-normal text-[#554d4f]">
                            — {item.label}
                          </span>
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={item.status} />
                          <span className="capitalize">{item.type}</span>
                          <span>· Order {item.displayOrder}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.label}`}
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
                              aria-label={`Edit ${item.label}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.label} to Trash`}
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
                <table className="w-full text-left">
                  <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                    <tr>
                      <th className="px-4 py-3" scope="col">
                        Value
                      </th>
                      <th className="px-4 py-3" scope="col">
                        Label
                      </th>
                      <th
                        className="hidden px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Section
                      </th>
                      <th className="px-3 py-3" scope="col">
                        Status
                      </th>
                      <th
                        className="hidden px-3 py-3 sm:table-cell"
                        scope="col"
                      >
                        Order
                      </th>
                      <th className="px-4 py-3 text-right" scope="col">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb] text-sm">
                    {items.map((item) => (
                      <tr className="align-middle" key={item.id}>
                        <th
                          className="px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.statValue}
                        </th>
                        <td className="px-4 py-4 text-[#554d4f]">
                          {item.label}
                        </td>
                        <td className="hidden px-4 py-4 capitalize text-[#716a6c] sm:table-cell">
                          {item.type}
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
                                aria-label={`Restore ${item.label}`}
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
                                  aria-label={`Edit ${item.label}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.label} to Trash`}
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
