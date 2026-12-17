"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Pencil, Quote, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import { ImageUploadField } from "../../components/ImageUploadField";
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

type Testimonial = {
  id: string;
  clientName: string;
  projectName: string;
  message: string;
  clientImageUrl: string | null;
  testimonialImageUrl: string | null;
  status: ContentStatus;
};

type TestimonialForm = {
  clientName: string;
  projectName: string;
  message: string;
  status: ContentStatus;
};

const emptyForm: TestimonialForm = {
  clientName: "",
  projectName: "",
  message: "",
  status: "draft",
};

function mapTestimonial(entry: Record<string, unknown>): Testimonial {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    clientName:
      typeof entry.clientName === "string" ? entry.clientName : "",
    projectName:
      typeof entry.projectName === "string" ? entry.projectName : "",
    message: typeof entry.message === "string" ? entry.message : "",
    clientImageUrl:
      typeof entry.clientImageUrl === "string" ? entry.clientImageUrl : null,
    testimonialImageUrl:
      typeof entry.testimonialImageUrl === "string"
        ? entry.testimonialImageUrl
        : null,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function TestimonialsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <TestimonialsManagerContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function TestimonialsManagerContent() {
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const confirm = useConfirm();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<TestimonialForm>(emptyForm);
  const [clientImage, setClientImage] = useState<File | null>(null);
  const [testimonialImage, setTestimonialImage] = useState<File | null>(null);
  const [removeClientImage, setRemoveClientImage] = useState(false);
  const [removeTestimonialImage, setRemoveTestimonialImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchTestimonials = useCallback(async () => {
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
        ? `/testimonials/deleted?${query.toString()}`
        : `/testimonials?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "testimonials",
      mapTestimonial,
    );
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadTestimonials = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchTestimonials();
      setItems(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load testimonials.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchTestimonials]);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  useEffect(() => {
    if (action === "create") {
      setEditingItem(null);
      setForm({ ...emptyForm });
      setClientImage(null);
      setTestimonialImage(null);
      return;
    }
    if (action === "edit" && editId) {
      if (editingItem?.id === editId) return;
      const found = items.find((item) => item.id === editId);
      if (found) {
        setEditingItem(found);
        setForm({
          clientName: found.clientName,
          projectName: found.projectName,
          message: found.message,
          status: found.status,
        });
        setClientImage(null);
        setTestimonialImage(null);
        return;
      }
      if (!isLoading) {
        void adminApi(`/testimonials/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapTestimonial(res.data);
              setEditingItem(loaded);
              setForm({
                clientName: loaded.clientName,
                projectName: loaded.projectName,
                message: loaded.message,
                status: loaded.status,
              });
              setClientImage(null);
              setTestimonialImage(null);
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Could not load testimonial.",
            );
          });
      }
    } else if (editingItem) {
      setEditingItem(null);
    }
  }, [action, editId, editingItem, isLoading, items]);

  function openCreateForm() {
    setEditingItem(null);
    setForm({ ...emptyForm });
    setClientImage(null);
    setTestimonialImage(null);
    setRemoveClientImage(false);
    setRemoveTestimonialImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: Testimonial) {
    setEditingItem(item);
    setForm({
      clientName: item.clientName,
      projectName: item.projectName,
      message: item.message,
      status: item.status,
    });
    setClientImage(null);
    setTestimonialImage(null);
    setRemoveClientImage(false);
    setRemoveTestimonialImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  function closeForm() {
    setEditingItem(null);
    setClientImage(null);
    setTestimonialImage(null);
    setRemoveClientImage(false);
    setRemoveTestimonialImage(false);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const body = new FormData();
    body.set("clientName", form.clientName.trim());
    if (form.projectName.trim()) {
      body.set("projectName", form.projectName.trim());
    }
    body.set("message", form.message.trim());
    body.set("status", form.status);
    if (clientImage) body.set("clientImage", clientImage);
    if (testimonialImage) body.set("testimonialImage", testimonialImage);

    try {
      if (editingItem) {
        await adminApi(`/testimonials/${editingItem.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Testimonial updated successfully.");
      } else {
        await adminApi("/testimonials", {
          method: "POST",
          body,
        });
        setSuccessMessage("Testimonial created successfully.");
      }
      closeForm();
      await loadTestimonials();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save testimonial.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: Testimonial) {
    if (!(await confirm(`Move testimonial from "${item.clientName}" to Trash?`))) {
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/testimonials/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Testimonial moved to Trash.");
      await loadTestimonials();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete testimonial.",
      );
    }
  }

  async function handleRestore(item: Testimonial) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/testimonials/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Testimonial restored successfully.");
      await loadTestimonials();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore testimonial.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add testimonial"
        description="Manage homeowner stories shown on the Premium website."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Testimonials"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Testimonials list view"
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
            searchPlaceholder="Search testimonials..."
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
                {editingItem ? "Edit testimonial" : "Create testimonial"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Add a client quote, project name, and optional photos.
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
              Client name
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, clientName: e.target.value }))
                }
                placeholder="e.g. Aarav Mehta"
                required
                value={form.clientName}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Project name (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, projectName: e.target.value }))
                }
                placeholder="e.g. Serene Villa Interiors"
                value={form.projectName}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Message
              <textarea
                className="mt-2 min-h-32 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, message: e.target.value }))
                }
                required
                value={form.message}
              />
            </label>
            <ImageUploadField
              existingUrl={editingItem?.clientImageUrl ?? null}
              file={clientImage}
              isRemoved={removeClientImage}
              label="Client photo (optional)"
              onFileChange={setClientImage}
              onRemoveExistingChange={setRemoveClientImage}
            />
            <ImageUploadField
              existingUrl={editingItem?.testimonialImageUrl ?? null}
              file={testimonialImage}
              isRemoved={removeTestimonialImage}
              label="Project photo (optional)"
              onFileChange={setTestimonialImage}
              onRemoveExistingChange={setRemoveTestimonialImage}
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
                    : "Create testimonial"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Testimonials"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}testimonial
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <Quote className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading testimonials...
            </p>
          ) : items.length === 0 ? (
            <EmptyListState
              icon={<Quote className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No testimonials found"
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
                          {item.clientName}
                        </p>
                        {item.projectName ? (
                          <p className="text-xs text-[#554d4f]">
                            {item.projectName}
                          </p>
                        ) : null}
                        <p className="mt-1.5 line-clamp-2 break-words text-sm text-[#716a6c]">
                          {item.message}
                        </p>
                        <div className="mt-2">
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.clientName}`}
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
                              aria-label={`Edit ${item.clientName}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.clientName} to Trash`}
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
                      <th className="w-[24%] px-4 py-3" scope="col">
                        Client
                      </th>
                      <th
                        className="hidden w-[22%] px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Project
                      </th>
                      <th
                        className="hidden w-[30%] px-4 py-3 md:table-cell"
                        scope="col"
                      >
                        Message
                      </th>
                      <th className="w-[12%] px-3 py-3" scope="col">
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
                          {item.clientName}
                        </th>
                        <td className="hidden break-words px-4 py-4 text-[#554d4f] sm:table-cell">
                          {item.projectName || "—"}
                        </td>
                        <td className="hidden px-4 py-4 md:table-cell">
                          <p className="line-clamp-2 break-words text-[#716a6c]">
                            {item.message}
                          </p>
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.clientName}`}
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
                                  aria-label={`Edit ${item.clientName}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.clientName} to Trash`}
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
