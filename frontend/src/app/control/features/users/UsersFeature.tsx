"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  KeyRound,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import { ControlSelect } from "../../components/ControlSelect";
import {
  ListControlsRow,
  ListFilterBar,
  PaginationFooter,
  parsePaginatedPayload,
  useCmsRouteParams,
  useDebouncedValue,
} from "../../components/CmsCollectionShell";
import { adminApi, isRecord, type AdminUser } from "../../lib/admin-api";

type UserRecord = AdminUser & {
  createdAt: string;
  deletedAt: string | null;
};

function mapUserRecord(user: unknown): UserRecord {
  if (
    !isRecord(user) ||
    typeof user.id !== "string" ||
    typeof user.fullName !== "string" ||
    typeof user.email !== "string" ||
    typeof user.role !== "string" ||
    typeof user.createdAt !== "string" ||
    (typeof user.deletedAt !== "string" && user.deletedAt !== null)
  ) {
    throw new Error("The users API returned an incomplete user record.");
  }

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    deletedAt: user.deletedAt,
  };
}

type UserRoleOption = "ADMIN" | "CONTENT_MANAGER";

function formatRole(role: string): string {
  return role === "CONTENT_MANAGER" ? "Content Manager" : "Admin";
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

export function UsersFeature() {
  return (
    <ControlWorkspace>
      {(currentAdmin) => (
        <Suspense fallback={null}>
          <UsersManager currentAdmin={currentAdmin} />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function UsersManager({ currentAdmin }: { currentAdmin: AdminUser }) {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringUserId, setRestoringUserId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRoleOption>("ADMIN");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  const fetchUsers = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    return parsePaginatedPayload(
      await adminApi(
        listMode === "trash"
          ? `/users/deleted?${query.toString()}`
          : `/users?${query.toString()}`,
      ),
      "users",
      mapUserRecord,
    );
  }, [debouncedSearch, listMode, page]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchUsers();
      setUsers(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load CMS users.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchUsers]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (action === "create") {
      setEditingUser(null);
      setFullName("");
      setEmail("");
      setRole("ADMIN");
      setPassword("");
      return;
    }
    if (action === "edit" && editId) {
      if (editingUser?.id === editId) return;
      let cancelled = false;
      void adminApi(`/users/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapUserRecord(res.data);
            setEditingUser(loaded);
            setFullName(loaded.fullName);
            setEmail(loaded.email);
            setRole(
              loaded.role === "CONTENT_MANAGER" ? "CONTENT_MANAGER" : "ADMIN",
            );
            setPassword("");
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load CMS user.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingUser) {
      setEditingUser(null);
    }
  }, [action, editId, editingUser]);

  async function refreshUsers() {
    await loadUsers();
  }

  function openCreateForm() {
    setEditingUser(null);
    setFullName("");
    setEmail("");
    setRole("ADMIN");
    setPassword("");
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(user: UserRecord) {
    setEditingUser(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: user.id });
  }

  function closeForm() {
    setEditingUser(null);
    setPassword("");
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const body = editingUser
      ? {
          fullName,
          email,
          role,
          ...(password ? { password } : {}),
        }
      : {
          fullName,
          email,
          password,
          role,
        };

    try {
      await adminApi(
        editingUser ? `/users/${encodeURIComponent(editingUser.id)}` : "/users",
        {
          method: editingUser ? "PATCH" : "POST",
          body: JSON.stringify(body),
        },
      );
      setSuccessMessage(
        editingUser
          ? "User updated successfully."
          : "User created successfully.",
      );
      closeForm();
      await refreshUsers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save this user.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteUser(user: UserRecord) {
    if (
      !(await confirm({
        title: "Delete user account",
        message: `Delete the CMS account for ${user.fullName}?`,
        confirmLabel: "Delete",
      }))
    ) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/users/${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      setSuccessMessage("User deleted successfully.");
      await refreshUsers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete this user.",
      );
    }
  }

  async function restoreUser(user: UserRecord) {
    setRestoringUserId(user.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/users/${encodeURIComponent(user.id)}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("User restored successfully.");
      await refreshUsers();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not restore this user.",
      );
    } finally {
      setRestoringUserId(null);
    }
  }

  return (
    <>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#685989]">
          Common · Both website experiences
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3 sm:mt-2">
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            CMS users
          </h1>
          {listMode === "active" && !isFormOpen ? (
            <button
              className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="size-4" />
              Add user
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Manage the administrator accounts that can access this workspace.
        </p>
      </header>

      <ListControlsRow hidden={isFormOpen}>
        <div
          aria-label="User list view"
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
            setQueryParams({ mode: null, action: null, id: null });
          }}
          type="button"
        >
          Active users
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
            setQueryParams({ mode: "trash", action: null, id: null });
          }}
          type="button"
        >
          <Trash2 className="size-4" />
          Trash
        </button>
      </div>

        <ListFilterBar
          onSearchChange={(value) => {
            setSearchQuery(value);
            setPage(1);
          }}
          search={searchQuery}
          searchPlaceholder="Search users by name or email..."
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
        <section
          aria-labelledby="user-form-title"
          className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                className="text-lg font-semibold text-[#292526]"
                id="user-form-title"
              >
                {editingUser ? "Edit user" : "Create user"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                User accounts have administrator access to the CMS.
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
                autoComplete="name"
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm outline-none focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                maxLength={255}
                onChange={(event) => setFullName(event.target.value)}
                required
                value={fullName}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Email address
              <input
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm outline-none focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                maxLength={255}
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Role
              <ControlSelect
                ariaLabel="Role"
                className="mt-2"
                onChange={(nextValue) =>
                  setRole(
                    nextValue === "CONTENT_MANAGER"
                      ? "CONTENT_MANAGER"
                      : "ADMIN",
                  )
                }
                options={[
                  { value: "ADMIN", label: "Admin" },
                  { value: "CONTENT_MANAGER", label: "Content Manager" },
                ]}
                value={role}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              {editingUser ? "New password (optional)" : "Password"}
              <span className="relative mt-2 block">
                <KeyRound
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9b9295]"
                />
                <input
                  autoComplete="new-password"
                  className="h-11 w-full rounded-md border border-[#e7e1e2] bg-white pl-10 pr-3 text-sm outline-none focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  required={!editingUser}
                  type="password"
                  value={password}
                />
              </span>
              <span className="mt-1 block text-xs font-normal text-[#91888a]">
                {editingUser
                  ? "Leave blank to keep the current password."
                  : "Use at least 8 characters."}
              </span>
            </label>
            <div className="flex flex-wrap items-center justify-end gap-2.5 sm:col-span-2">
              <button
                className="rounded-md border border-[#e6dfe0] px-4 py-2 text-sm font-medium text-[#554d4f] hover:bg-[#faf8f8]"
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8f1f3e] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSaving}
                type="submit"
              >
                {isSaving
                  ? "Saving..."
                  : editingUser
                    ? "Save changes"
                    : "Create user"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section
        aria-label="CMS users list"
        className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white"
        hidden={isFormOpen}
      >
        <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#332e30]">Users</h2>
            <p className="mt-1 text-xs text-[#8b8285]">
              {total} {listMode === "trash" ? "deleted " : ""}
              administrator{total === 1 ? "" : "s"}
            </p>
          </div>
          <UserRound className="size-5 text-[#8b8285]" />
        </div>

        {isLoading ? (
          <p
            className="px-5 py-10 text-center text-sm text-[#777173]"
            role="status"
          >
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <UserRound className="mx-auto size-8 text-[#b8aeb0]" />
            <p className="mt-3 text-sm font-medium text-[#554d4f]">
              {listMode === "trash" ? "Trash is empty" : "No users found"}
            </p>
            <p className="mt-1 text-xs text-[#8b8285]">
              {listMode === "trash"
                ? "Deleted users will appear here."
                : "Add a user to grant access to the CMS."}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#f0ebeb] xl:hidden">
              {users.map((user) => {
                const isCurrentUser =
                  user.email.toLowerCase() === currentAdmin.email.toLowerCase();
                return (
                  <article className="space-y-3 p-4" key={user.id}>
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-[#332e30]">
                        {user.fullName}
                        {isCurrentUser ? (
                          <span className="ml-2 text-xs font-normal text-[#8b8285]">
                            You
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 break-all text-sm text-[#716a6c]">
                        {user.email}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#82797b]">
                      <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 font-medium text-[#921f40]">
                        {user.role}
                      </span>
                      <span>
                        {listMode === "trash" ? "Deleted" : "Created"}{" "}
                        {formatDate(
                          listMode === "trash"
                            ? (user.deletedAt ?? user.createdAt)
                            : user.createdAt,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-end gap-2 border-t border-[#f5f1f1] pt-2">
                      {listMode === "trash" ? (
                        <button
                          aria-label={`Restore ${user.fullName}`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                          disabled={restoringUserId === user.id}
                          onClick={() => void restoreUser(user)}
                          type="button"
                        >
                          <RotateCcw className="size-4" />
                          {restoringUserId === user.id
                            ? "Restoring..."
                            : "Restore"}
                        </button>
                      ) : (
                        <>
                          <button
                            aria-label={`Edit ${user.fullName}`}
                            className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                            onClick={() => openEditForm(user)}
                            type="button"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            aria-label={
                              isCurrentUser
                                ? "You cannot delete your own account"
                                : `Delete ${user.fullName}`
                            }
                            className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                            disabled={isCurrentUser}
                            onClick={() => void deleteUser(user)}
                            title={
                              isCurrentUser
                                ? "You cannot delete your own account"
                                : "Delete user"
                            }
                            type="button"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-[#faf8f8] text-xs uppercase tracking-wide text-[#8b8285]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">
                      {listMode === "trash" ? "Deleted" : "Created"}
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebeb]">
                  {users.map((user) => {
                    const isCurrentUser =
                      user.email.toLowerCase() ===
                      currentAdmin.email.toLowerCase();
                    return (
                      <tr className="text-[#554d4f]" key={user.id}>
                        <td className="px-5 py-4 font-medium text-[#332e30]">
                          {user.fullName}
                          {isCurrentUser ? (
                            <span className="ml-2 text-xs font-normal text-[#8b8285]">
                              You
                            </span>
                          ) : null}
                        </td>
                        <td className="px-5 py-4">{user.email}</td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 text-xs font-medium text-[#921f40]">
                            {formatRole(user.role)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[#82797b]">
                          {formatDate(
                            listMode === "trash"
                              ? (user.deletedAt ?? user.createdAt)
                              : user.createdAt,
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${user.fullName}`}
                                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                disabled={restoringUserId === user.id}
                                onClick={() => void restoreUser(user)}
                                type="button"
                              >
                                <RotateCcw className="size-4" />
                                {restoringUserId === user.id
                                  ? "Restoring..."
                                  : "Restore"}
                              </button>
                            ) : (
                              <>
                                <button
                                  aria-label={`Edit ${user.fullName}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(user)}
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={
                                    isCurrentUser
                                      ? "You cannot delete your own account"
                                      : `Delete ${user.fullName}`
                                  }
                                  className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                  disabled={isCurrentUser}
                                  onClick={() => void deleteUser(user)}
                                  title={
                                    isCurrentUser
                                      ? "You cannot delete your own account"
                                      : "Delete user"
                                  }
                                  type="button"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
