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

type SiteType = "premium" | "modular";

type ContactLead = {
  id: string;
  siteType: SiteType;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  projectType: string;
  message: string;
  createdAt: string;
  deletedAt: string | null;
};

type ContactLeadForm = {
  siteType: SiteType;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  projectType: string;
  message: string;
};

const emptyForm: ContactLeadForm = {
  siteType: "premium",
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  projectType: "",
  message: "",
};

function mapContactLead(entry: Record<string, unknown>): ContactLead {
  const siteType: SiteType =
    entry.siteType === "modular" ? "modular" : "premium";

  return {
    id: typeof entry.id === "string" ? entry.id : "",
    siteType,
    fullName: typeof entry.fullName === "string" ? entry.fullName : "",
    email: typeof entry.email === "string" ? entry.email : "",
    phone: typeof entry.phone === "string" ? entry.phone : "",
    subject: typeof entry.subject === "string" ? entry.subject : "",
    projectType: typeof entry.projectType === "string" ? entry.projectType : "",
    message: typeof entry.message === "string" ? entry.message : "",
    createdAt: typeof entry.createdAt === "string" ? entry.createdAt : "",
    deletedAt: typeof entry.deletedAt === "string" ? entry.deletedAt : null,
  };
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
}

export function ContactLeadsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <ContactLeadsContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function ContactLeadsContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<ContactLead | null>(null);
  const [form, setForm] = useState<ContactLeadForm>(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [siteFilter, setSiteFilter] = useState("");

  const fetchLeads = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active" && siteFilter) {
      query.set("siteType", siteFilter);
    }
    const path =
      listMode === "trash"
        ? `/leads-contact/deleted?${query.toString()}`
        : `/leads-contact?${query.toString()}`;
    return parsePaginatedPayload(
      await adminApi(path),
      "contact leads",
      mapContactLead,
    );
  }, [debouncedSearch, listMode, page, siteFilter]);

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
          : "Could not load contact leads.",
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
      void adminApi(`/leads-contact/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapContactLead(res.data);
            setEditingLead(loaded);
            setForm({
              siteType: loaded.siteType,
              fullName: loaded.fullName,
              email: loaded.email,
              phone: loaded.phone,
              subject: loaded.subject,
              projectType: loaded.projectType,
              message: loaded.message,
            });
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load contact lead.",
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

  function openEditForm(item: ContactLead) {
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

    const basePayload = {
      siteType: form.siteType,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      subject: form.subject.trim() || undefined,
      projectType: form.projectType.trim() || undefined,
      message: form.message.trim(),
    };

    try {
      if (editingLead) {
        await adminApi(`/leads-contact/${editingLead.id}`, {
          method: "PATCH",
          body: JSON.stringify(basePayload),
        });
        setSuccessMessage("Contact lead updated successfully.");
      } else {
        await adminApi("/leads-contact", {
          method: "POST",
          body: JSON.stringify(basePayload),
        });
        setSuccessMessage("Contact lead created successfully.");
      }
      closeForm();
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save contact lead.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: ContactLead) {
    if (
      !(await confirm({
        title: "Move contact lead to Trash",
        message: `Move contact lead from "${item.fullName}" to Trash?`,
        confirmLabel: "Move to Trash",
      }))
    ) {
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/leads-contact/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Contact lead moved to Trash.");
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete contact lead.",
      );
    }
  }

  async function handleRestore(item: ContactLead) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/leads-contact/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Contact lead restored.");
      await loadLeads();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore contact lead.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        description="Manage contact enquiries submitted across the Premium and Modular websites."
        eyebrow="Common · Both website experiences"
        eyebrowColorClass="text-[#685989]"
        onAdd={openCreateForm}
        showAddButton={false}
        title="Contact leads"
      />

      {!isFormOpen ? (
        <ListControlsRow>
          <ListModeToggle
            label="Contact leads list view"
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
                aria-label="Filter by site"
                onChange={(value) => {
                  setSiteFilter(value);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All websites" },
                  { value: "premium", label: "Premium" },
                  { value: "modular", label: "Modular" },
                ]}
                value={siteFilter}
              />
            ) : null}
          </ListFilterBar>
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
                {editingLead ? "Edit contact lead" : "Create contact lead"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                View or update contact enquiry details.
              </p>
            </div>
            <button
              aria-label="Close form"
              className="grid size-9 place-items-center rounded-md text-[#8b8285] hover:bg-[#f8f5f5]"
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
              Phone (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={20}
                onChange={(e) =>
                  setForm((c) => ({ ...c, phone: e.target.value }))
                }
                value={form.phone}
              />
            </label>
            <div className="text-sm font-medium text-[#383234]">
              <span>Website</span>
              <ControlSelect
                aria-label="Website"
                buttonClassName="mt-2 h-11 w-full"
                onChange={(val) =>
                  setForm((c) => ({
                    ...c,
                    siteType: val === "modular" ? "modular" : "premium",
                  }))
                }
                options={[
                  { value: "premium", label: "Premium" },
                  { value: "modular", label: "Modular" },
                ]}
                value={form.siteType}
              />
            </div>
            <label className="text-sm font-medium text-[#383234]">
              Subject (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, subject: e.target.value }))
                }
                value={form.subject}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Project type (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={100}
                onChange={(e) =>
                  setForm((c) => ({ ...c, projectType: e.target.value }))
                }
                value={form.projectType}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Message
              <textarea
                className="mt-2 min-h-24 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, message: e.target.value }))
                }
                required
                value={form.message}
              />
            </label>
            <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                className="w-full rounded-md border border-[#e6dfe0] px-4 py-2.5 text-sm font-medium text-[#554d4f] hover:bg-[#faf8f8] sm:w-auto"
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
              <button
                className="w-full rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8f1f3e] disabled:opacity-60 sm:w-auto"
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
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Contact leads"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}enquir
                {total === 1 ? "y" : "ies"}
              </p>
            </div>
            <Mail className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p className="px-5 py-10 text-center text-sm text-[#777173]">
              Loading contact leads...
            </p>
          ) : leads.length === 0 ? (
            <EmptyListState
              icon={<Mail className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No contact leads found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] xl:hidden">
                {leads.map((item) => (
                  <article className="space-y-3 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#332e30]">
                          {item.fullName}
                        </p>
                        <p className="text-xs text-[#8b8285]">
                          {item.email}
                          {item.phone ? ` · ${item.phone}` : ""}
                        </p>
                      </div>
                      <StatusBadge status={item.siteType} />
                    </div>
                    <p className="text-xs text-[#696163]">
                      {item.subject || item.projectType || "General enquiry"} ·{" "}
                      {formatDate(item.createdAt)}
                    </p>
                    <div className="flex justify-end gap-2">
                      {listMode === "trash" ? (
                        <button
                          aria-label={`Restore ${item.fullName}`}
                          className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                          disabled={restoringId === item.id}
                          onClick={() => void handleRestore(item)}
                          type="button"
                        >
                          <RotateCcw className="size-4" />
                          {restoringId === item.id ? "Restoring..." : "Restore"}
                        </button>
                      ) : (
                        <>
                          <button
                            aria-label={`Edit ${item.fullName}`}
                            className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                            onClick={() => openEditForm(item)}
                            type="button"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            aria-label={`Delete ${item.fullName}`}
                            className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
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
              <div className="hidden overflow-x-auto xl:block">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead className="bg-[#faf8f8] text-xs uppercase tracking-wide text-[#8b8285]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Name</th>
                      <th className="px-4 py-3 font-semibold">Contact</th>
                      <th className="px-4 py-3 font-semibold">Website</th>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ebeb]">
                    {leads.map((item) => (
                      <tr className="text-[#554d4f]" key={item.id}>
                        <td className="px-4 py-3 font-medium text-[#332e30]">
                          {item.fullName}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div>{item.email}</div>
                          {item.phone ? (
                            <div className="text-[#8b8285]">{item.phone}</div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {item.siteType}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div>{item.subject || "—"}</div>
                          {item.projectType ? (
                            <div className="text-[#8b8285]">
                              {item.projectType}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#82797b]">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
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
                                  aria-label={`Delete ${item.fullName}`}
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
