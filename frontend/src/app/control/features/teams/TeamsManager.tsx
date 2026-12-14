"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, RotateCcw, Trash2, Users, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import {
  CmsCollectionHeader,
  EmptyListState,
  ListModeToggle,
  PaginationFooter,
  parsePaginatedPayload,
  StatusAlerts,
  StatusBadge,
  type ContentStatus,
  type ListMode,
} from "../../components/CmsCollectionShell";
import { adminApi } from "../../lib/admin-api";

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
    imageUrl: typeof entry.imageUrl === "string" ? entry.imageUrl : null,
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
    <ControlWorkspace>{() => <TeamsManagerContent />}</ControlWorkspace>
  );
}

function TeamsManagerContent() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [listMode, setListMode] = useState<ListMode>("active");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [form, setForm] = useState<TeamForm>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchMembers = useCallback(async () => {
    const path =
      listMode === "trash"
        ? `/teams/deleted?page=${page}&limit=10`
        : `/teams?page=${page}&limit=10`;
    return parsePaginatedPayload(await adminApi(path), "teams", mapTeamMember);
  }, [listMode, page]);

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

  function openCreateForm() {
    setEditingMember(null);
    setForm({ ...emptyForm, displayOrder: String(total + 1) });
    setSelectedFile(null);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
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
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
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
      setIsFormOpen(false);
      setEditingMember(null);
      setSelectedFile(null);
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
    if (!window.confirm(`Move "${member.fullName}" to Trash?`)) return;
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

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add team member"
        description="Manage team profiles shown on the Premium website."
        eyebrow="Premium website"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Teams"
      />

      {!isFormOpen ? (
        <ListModeToggle
          label="Teams list view"
          listMode={listMode}
          onChange={(mode) => {
            setListMode(mode);
            setPage(1);
            setIsFormOpen(false);
          }}
        />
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
              onClick={() => setIsFormOpen(false)}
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
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Profile photo (optional)
              <input
                accept="image/avif,image/jpeg,image/png,image/webp"
                className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                type="file"
              />
              {editingMember?.imageUrl ? (
                <span className="mt-1 block break-all text-xs font-normal text-[#91888a]">
                  Current image: {editingMember.imageUrl}
                </span>
              ) : null}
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
            <label className="text-sm font-medium text-[#383234]">
              Status
              <select
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm capitalize"
                onChange={(e) =>
                  setForm((c) => ({
                    ...c,
                    status: e.target.value as ContentStatus,
                  }))
                }
                value={form.status}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                className="w-full rounded-md border border-[#e6dfe0] px-4 py-2.5 text-sm font-medium sm:w-auto"
                onClick={() => setIsFormOpen(false)}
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
              <div className="overflow-x-auto">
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
  );
}
