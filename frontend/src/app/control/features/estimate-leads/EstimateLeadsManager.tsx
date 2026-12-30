"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Mail, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import { ControlSelect } from "../../components/ControlSelect";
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
} from "../../components/CmsCollectionShell";
import { adminApi, isRecord } from "../../lib/admin-api";

type EstimateFormType = "normal" | "calculator";

type EstimateLead = {
  id: string;
  formType: EstimateFormType;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  projectLocation: string;
  propertyType: string;
  message: string;
  createdAt: string;
};

type EstimateLeadForm = {
  formType: EstimateFormType;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  projectLocation: string;
  propertyType: string;
  message: string;
};

const emptyForm: EstimateLeadForm = {
  formType: "normal",
  fullName: "",
  email: "",
  phone: "",
  projectType: "",
  projectLocation: "",
  propertyType: "",
  message: "",
};

function mapLead(entry: Record<string, unknown>): EstimateLead {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    formType: entry.formType === "calculator" ? "calculator" : "normal",
    fullName: typeof entry.fullName === "string" ? entry.fullName : "",
    email: typeof entry.email === "string" ? entry.email : "",
    phone: typeof entry.phone === "string" ? entry.phone : "",
    projectType:
      typeof entry.projectType === "string" ? entry.projectType : "",
    projectLocation:
      typeof entry.projectLocation === "string" ? entry.projectLocation : "",
    propertyType:
      typeof entry.propertyType === "string" ? entry.propertyType : "",
    message: typeof entry.message === "string" ? entry.message : "",
    createdAt:
      typeof entry.createdAt === "string" ? entry.createdAt.slice(0, 10) : "",
  };
}

export function EstimateLeadsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <EstimateLeadsManagerContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function EstimateLeadsManagerContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [leads, setLeads] = useState<EstimateLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<EstimateLead | null>(null);
  const [form, setForm] = useState<EstimateLeadForm>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [formTypeFilter, setFormTypeFilter] = useState("");

  const fetchLeads = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active" && formTypeFilter) {
      query.set("formType", formTypeFilter);
    }
    const path =
      listMode === "trash"
        ? `/leads-estimate/deleted?${query.toString()}`
        : `/leads-estimate?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "estimate leads",
      mapLead,
    );
  }, [debouncedSearch, formTypeFilter, listMode, page]);

  const loadLeads = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchLeads();
      setLeads(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load estimate leads.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchLeads]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (action === "create") {
      setEditingLead(null);
      setForm({ ...emptyForm });
      return;
    }
    if (action === "edit" && editId) {
      if (editingLead?.id === editId) return;
      let cancelled = false;
      void adminApi(`/leads-estimate/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapLead(res.data);
            setEditingLead(loaded);
            setForm({
              formType: loaded.formType,
              fullName: loaded.fullName,
              email: loaded.email,
              phone: loaded.phone,
              projectType: loaded.projectType,
              projectLocation: loaded.projectLocation,
              propertyType: loaded.propertyType,
              message: loaded.message,
            });
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load estimate lead.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingLead) {
      setEditingLead(null);
    }
  }, [action, editId, editingLead]);

  function openCreateForm() {
    setEditingLead(null);
    setForm({ ...emptyForm });
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: EstimateLead) {
    setEditingLead(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  function closeForm() {
    setEditingLead(null);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const payload = {
      formType: form.formType,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      ...(form.projectType.trim()
        ? { projectType: form.projectType.trim() }
        : {}),
      ...(form.projectLocation.trim()
        ? { projectLocation: form.projectLocation.trim() }
        : {}),
      ...(form.propertyType.trim()
        ? { propertyType: form.propertyType.trim() }
        : {}),
      ...(form.message.trim() ? { message: form.message.trim() } : {}),
    };

    try {
      if (editingLead) {
        await adminApi(`/leads-estimate/${editingLead.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Estimate lead updated successfully.");
      } else {
        await adminApi("/leads-estimate", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMessage("Estimate lead created successfully.");
      }
      closeForm();
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save estimate lead.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: EstimateLead) {
    if (
      !(await confirm({
        title: "Move estimate lead to Trash",
        message: `Move estimate lead from "${item.fullName}" to Trash?`,
        confirmLabel: "Move to Trash",
      }))
    ) {
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/leads-estimate/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Estimate lead moved to Trash.");
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete estimate lead.",
      );
    }
  }

  async function handleRestore(item: EstimateLead) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/leads-estimate/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Estimate lead restored.");
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore estimate lead.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        description="Manage estimate enquiries submitted on the Modular website."
        eyebrow="Modular website"
        eyebrowColorClass="text-[#58715e]"
        onAdd={openCreateForm}
        showAddButton={false}
        title="Estimate leads"
      />

      <ListControlsRow hidden={isFormOpen}>
        <ListModeToggle
          label="Estimate leads list view"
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
          search={searchQuery}
          searchPlaceholder="Search leads by name, email, phone..."
        >
          {listMode === "active" ? (
            <ControlSelect
              ariaLabel="Filter by form type"
              buttonClassName="h-9 min-w-[8.5rem] sm:h-10 sm:min-w-[9.5rem]"
              className="w-auto"
              onChange={(nextValue) => {
                setFormTypeFilter(nextValue);
                setPage(1);
              }}
              options={[
                { value: "", label: "All form types" },
                { value: "NORMAL", label: "Normal" },
                { value: "DETAILED", label: "Detailed" },
              ]}
              value={formTypeFilter}
            />
          ) : null}
        </ListFilterBar>
      </ListControlsRow>

      <StatusAlerts
        errorMessage={errorMessage}
        successMessage={successMessage}
      />

      {isFormOpen ? (
        <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#292526]">
                {editingLead ? "Edit estimate lead" : "Create estimate lead"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Record or update customer enquiry details.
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
              Full name
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, fullName: e.target.value }))
                }
                required
                value={form.fullName}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Email
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, email: e.target.value }))
                }
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Phone
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={20}
                onChange={(e) =>
                  setForm((c) => ({ ...c, phone: e.target.value }))
                }
                required
                value={form.phone}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Form type
              <ControlSelect
                ariaLabel="Form type"
                className="mt-2"
                onChange={(nextValue) =>
                  setForm((c) => ({
                    ...c,
                    formType: nextValue as EstimateFormType,
                  }))
                }
                options={[
                  { value: "normal", label: "Normal" },
                  { value: "calculator", label: "Calculator" },
                ]}
                value={form.formType}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Project type
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, projectType: e.target.value }))
                }
                placeholder="e.g. Modular Kitchen & Wardrobes"
                required={form.formType === "normal"}
                value={form.projectType}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Location (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, projectLocation: e.target.value }))
                }
                value={form.projectLocation}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Property type (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={100}
                onChange={(e) =>
                  setForm((c) => ({ ...c, propertyType: e.target.value }))
                }
                value={form.propertyType}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Message
              <textarea
                className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, message: e.target.value }))
                }
                required={form.formType === "normal"}
                value={form.message}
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
                  : editingLead
                    ? "Save changes"
                    : "Create lead"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">Estimate leads</h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} lead{total === 1 ? "" : "s"}
              </p>
            </div>
            <Mail className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading estimate leads...
            </p>
          ) : leads.length === 0 ? (
            <EmptyListState
              icon={<Mail className="size-8" />}
              message="No estimate leads found"
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {leads.map((item) => (
                  <article className="space-y-2.5 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-[#332e30]">
                          {item.fullName}
                        </p>
                        <p className="truncate text-xs text-[#554d4f]">
                          {item.email}
                        </p>
                        {item.phone ? (
                          <p className="text-xs text-[#8b8285]">{item.phone}</p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={item.formType} />
                          {item.projectType ? <span>{item.projectType}</span> : null}
                          {item.projectLocation ? (
                            <span>· {item.projectLocation}</span>
                          ) : null}
                          {item.createdAt ? <span>· {item.createdAt}</span> : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.fullName}`}
                            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                            disabled={restoringId === item.id}
                            onClick={() => void handleRestore(item)}
                            type="button"
                          >
                            <RotateCcw className="size-3.5" />
                            {restoringId === item.id
                              ? "Restoring..."
                              : "Restore"}
                          </button>
                        ) : (
                          <>
                            <button
                              aria-label={`Edit ${item.fullName}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.fullName} to Trash`}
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
                        Name
                      </th>
                      <th
                        className="hidden px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Contact
                      </th>
                      <th
                        className="hidden px-4 py-3 md:table-cell"
                        scope="col"
                      >
                        Project
                      </th>
                      <th className="px-3 py-3" scope="col">
                        Type
                      </th>
                      <th className="px-4 py-3 text-right" scope="col">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb] text-sm">
                    {leads.map((item) => (
                      <tr className="align-top" key={item.id}>
                        <th
                          className="px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          <div>{item.fullName}</div>
                          <div className="mt-0.5 text-xs font-normal text-[#8b8285]">
                            {item.createdAt || "—"}
                          </div>
                        </th>
                        <td className="hidden px-4 py-4 text-[#554d4f] sm:table-cell">
                          <div>{item.email}</div>
                          <div className="mt-0.5 text-xs text-[#8b8285]">
                            {item.phone}
                          </div>
                        </td>
                        <td className="hidden px-4 py-4 text-[#716a6c] md:table-cell">
                          <div>{item.projectType || "—"}</div>
                          {item.projectLocation ? (
                            <div className="mt-0.5 text-xs text-[#8b8285]">
                              {item.projectLocation}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.formType} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.fullName}`}
                                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                disabled={restoringId === item.id}
                                onClick={() => void handleRestore(item)}
                                type="button"
                              >
                                <RotateCcw className="size-3.5" />
                                {restoringId === item.id
                                  ? "Restoring..."
                                  : "Restore"}
                              </button>
                            ) : (
                              <>
                                <button
                                  aria-label={`Edit ${item.fullName}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.fullName} to Trash`}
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
