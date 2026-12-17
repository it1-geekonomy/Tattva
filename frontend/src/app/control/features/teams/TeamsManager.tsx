"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Pencil, RotateCcw, Trash2, Users, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import { ImageUploadField } from "../../components/ImageUploadField";
import { TeamOverviewSection } from "./TeamOverviewSection";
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

type TeamMember = {
  id: string;
  fullName: string;
  designation: string;
  imageUrl: string | null;
  displayOrder: number;
  status: ContentStatus;
};

type TeamForm = {
  fullName: string;
  designation: string;
  displayOrder: string;
  status: ContentStatus;
};

const emptyForm: TeamForm = {
  fullName: "",
  designation: "",
  displayOrder: "1",
  status: "draft",
};

function mapTeamMember(entry: Record<string, unknown>): TeamMember {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    fullName: typeof entry.fullName === "string" ? entry.fullName : "",
    designation:
      typeof entry.designation === "string" ? entry.designation : "",
    imageUrl:
      typeof entry.teamImageUrl === "string"
        ? entry.teamImageUrl
        : typeof entry.imageUrl === "string"
          ? entry.imageUrl
          : null,
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function TeamsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <TeamsManagerContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function TeamsManagerContent() {
  const confirm = useConfirm();
  const { action, editId, tab, listMode, setQueryParams } = useCmsRouteParams();
  const activeTab: "members" | "overview" =
    tab === "overview" ? "overview" : "members";
  const isOverviewFormOpen =
    activeTab === "overview" &&
    (action === "create" || (action === "edit" && Boolean(editId)));
  const isFormOpen =
    activeTab === "members" &&
    (action === "create" || (action === "edit" && Boolean(editId)));

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<TeamForm>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchMembers = useCallback(async () => {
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
        ? `/teams/deleted?${query.toString()}`
        : `/teams?${query.toString()}`;
    return parsePaginatedPayload(await adminApi(path), "teams", mapTeamMember);
  }, [debouncedSearch, listMode, page, statusFilter]);

  const loadMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchMembers();
      setMembers(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load team members.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchMembers]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    if (activeTab !== "members") return;
    if (action === "create") {
      setEditingMember(null);
      setForm({ ...emptyForm, displayOrder: String(total + 1) });
      setSelectedFile(null);
      setRemoveExistingImage(false);
      return;
    }
    if (action === "edit" && editId) {
      if (editingMember?.id === editId) return;
      const found = members.find((item) => item.id === editId);
      if (found) {
        setEditingMember(found);
        setForm({
          fullName: found.fullName,
          designation: found.designation,
          displayOrder: String(found.displayOrder),
          status: found.status,
        });
        setSelectedFile(null);
        setRemoveExistingImage(false);
        return;
      }
      if (!isLoading) {
        void adminApi(`/teams/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const loaded = mapTeamMember(res.data);
              setEditingMember(loaded);
              setForm({
                fullName: loaded.fullName,
                designation: loaded.designation,
                displayOrder: String(loaded.displayOrder),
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
                : "Could not load team member.",
            );
          });
      }
    } else if (editingMember) {
      setEditingMember(null);
    }
  }, [action, activeTab, editId, editingMember, isLoading, members, total]);

  function openCreateForm() {
    setEditingMember(null);
    setForm({ ...emptyForm, displayOrder: String(total + 1) });
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(member: TeamMember) {
    setEditingMember(member);
    setForm({
      fullName: member.fullName,
      designation: member.designation,
      displayOrder: String(member.displayOrder),
      status: member.status,
    });
    setSelectedFile(null);
    setRemoveExistingImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: member.id });
  }

  function closeForm() {
    setEditingMember(null);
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
    body.set("fullName", form.fullName.trim());
    body.set("designation", form.designation.trim());
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    body.set("status", form.status);
    if (selectedFile) {
      body.set("file", selectedFile);
    }

    try {
      if (editingMember) {
        await adminApi(`/teams/${editingMember.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Team member updated successfully.");
      } else {
        await adminApi("/teams", {
          method: "POST",
          body,
        });
        setSuccessMessage("Team member created successfully.");
      }
      closeForm();
      await loadMembers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save team member.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(member: TeamMember) {
    if (!(await confirm(`Move "${member.fullName}" to Trash?`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/teams/${member.id}`, { method: "DELETE" });
      setSuccessMessage("Team member moved to Trash.");
      await loadMembers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete team member.",
      );
    }
  }

  async function handleRestore(member: TeamMember) {
    setRestoringId(member.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/teams/${member.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Team member restored successfully.");
      await loadMembers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore team member.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  const sectionTabs = (
    <div
      aria-label="Teams section"
      className="inline-flex w-auto self-start rounded-md border border-[#e6dfe0] bg-white p-1"
      role="tablist"
    >
      <button
        aria-selected={activeTab === "members"}
        className={`rounded px-2.5 py-1.5 text-center text-xs font-medium transition sm:px-3.5 sm:text-sm ${
          activeTab === "members"
            ? "bg-[#f8eef1] text-[#921f40]"
            : "text-[#716a6c] hover:bg-[#faf8f8]"
        }`}
        onClick={() => {
          setQueryParams({
            tab: null,
            action: null,
            id: null,
            mode: null,
          });
        }}
        role="tab"
        type="button"
      >
        Team members
      </button>
      <button
        aria-selected={activeTab === "overview"}
        className={`rounded px-2.5 py-1.5 text-center text-xs font-medium transition sm:px-3.5 sm:text-sm ${
          activeTab === "overview"
            ? "bg-[#f8eef1] text-[#921f40]"
            : "text-[#716a6c] hover:bg-[#faf8f8]"
        }`}
        onClick={() => {
          setQueryParams({
            tab: "overview",
            action: null,
            id: null,
            mode: null,
          });
        }}
        role="tab"
        type="button"
      >
        Team overview
      </button>
    </div>
  );

  return (
    <>
      <CmsCollectionHeader
        addLabel={
          activeTab === "overview" ? "Add team overview" : "Add team member"
        }
        description="Manage team profiles and the full team overview shown on the Premium website."
        eyebrow="Premium website"
        onAdd={() => {
          if (activeTab === "overview") {
            setQueryParams({ tab: "overview", action: "create", id: null });
          } else {
            openCreateForm();
          }
        }}
        showAddButton={
          activeTab === "overview"
            ? !isOverviewFormOpen
            : listMode === "active" && !isFormOpen
        }
        title="Teams"
      />

      {activeTab === "overview" ? (
        <TeamOverviewSection tabsSlot={sectionTabs} />
      ) : (
        <>
          {!isFormOpen ? (
            <ListControlsRow>
              <div className="order-1 flex w-full flex-wrap items-center justify-between gap-2 xl:w-auto xl:shrink-0 xl:justify-start">
                {sectionTabs}
                <ListModeToggle
                  label="Teams list view"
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
                searchPlaceholder="Search team members..."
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
                {editingMember ? "Edit team member" : "Create team member"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Add profile details and an optional portrait image.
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
                placeholder="e.g. Aarav Sharma"
                required
                value={form.fullName}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Designation
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, designation: e.target.value }))
                }
                placeholder="e.g. Principal Architect"
                required
                value={form.designation}
              />
            </label>
            <ImageUploadField
              className="sm:col-span-2"
              existingUrl={editingMember?.imageUrl ?? null}
              file={selectedFile}
              isRemoved={removeExistingImage}
              label="Profile photo"
              onFileChange={setSelectedFile}
              onRemoveExistingChange={setRemoveExistingImage}
              required={!editingMember || removeExistingImage}
            />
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
                  : editingMember
                    ? "Save changes"
                    : "Create member"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Team members"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}member
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <Users className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading team members...
            </p>
          ) : members.length === 0 ? (
            <EmptyListState
              icon={<Users className="size-8" />}
              message={
                listMode === "trash"
                  ? "Trash is empty"
                  : "No team members found"
              }
            />
          ) : (
            <>
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {members.map((member) => (
                  <article className="space-y-2 p-4" key={member.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-[#332e30]">
                          {member.fullName}
                        </p>
                        <p className="truncate text-sm text-[#554d4f]">
                          {member.designation}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={member.status} />
                          <span>Order {member.displayOrder}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${member.fullName}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                            disabled={restoringId === member.id}
                            onClick={() => void handleRestore(member)}
                            type="button"
                          >
                            <RotateCcw className="size-4" />
                            Restore
                          </button>
                        ) : (
                          <>
                            <button
                              aria-label={`Edit ${member.fullName}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(member)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${member.fullName} to Trash`}
                              className="grid size-9 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                              onClick={() => void handleDelete(member)}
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
                      <th className="px-4 py-3" scope="col">
                        Designation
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
                    {members.map((member) => (
                      <tr className="align-middle" key={member.id}>
                        <th
                          className="px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {member.fullName}
                        </th>
                        <td className="px-4 py-4 text-[#554d4f]">
                          {member.designation}
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={member.status} />
                        </td>
                        <td className="hidden px-3 py-4 text-[#716a6c] sm:table-cell">
                          {member.displayOrder}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${member.fullName}`}
                                className="grid size-8 place-items-center rounded-md text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                disabled={restoringId === member.id}
                                onClick={() => void handleRestore(member)}
                                title="Restore"
                                type="button"
                              >
                                <RotateCcw className="size-4" />
                              </button>
                            ) : (
                              <>
                                <button
                                  aria-label={`Edit ${member.fullName}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(member)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${member.fullName} to Trash`}
                                  className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                                  onClick={() => void handleDelete(member)}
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
      )}
    </>
  );
}
