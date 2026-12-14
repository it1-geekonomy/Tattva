"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FileText, Pencil, RotateCcw, Trash2, X } from "lucide-react";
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
import { adminApi, isRecord } from "../../lib/admin-api";

type BlogCategory = {
  id: string;
  name: string;
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  blogDate: string;
  readTimeMinutes: number | null;
  shortDescription: string;
  introContent: string;
  status: ContentStatus;
};

type BlogForm = {
  title: string;
  slug: string;
  categoryId: string;
  blogDate: string;
  readTimeMinutes: string;
  shortDescription: string;
  introContent: string;
  status: ContentStatus;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const emptyForm: BlogForm = {
  title: "",
  slug: "",
  categoryId: "",
  blogDate: todayIso(),
  readTimeMinutes: "5",
  shortDescription: "",
  introContent: "",
  status: "draft",
};

function mapBlog(entry: Record<string, unknown>): BlogPost {
  const category = isRecord(entry.category) ? entry.category : null;
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    title: typeof entry.title === "string" ? entry.title : "",
    slug: typeof entry.slug === "string" ? entry.slug : "",
    categoryId: typeof entry.categoryId === "string" ? entry.categoryId : "",
    categoryName:
      category && typeof category.name === "string" ? category.name : "—",
    blogDate:
      typeof entry.blogDate === "string" ? entry.blogDate.slice(0, 10) : "",
    readTimeMinutes:
      typeof entry.readTimeMinutes === "number" ? entry.readTimeMinutes : null,
    shortDescription:
      typeof entry.shortDescription === "string" ? entry.shortDescription : "",
    introContent:
      typeof entry.introContent === "string" ? entry.introContent : "",
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function BlogsManager() {
  return (
    <ControlWorkspace>{() => <BlogsManagerContent />}</ControlWorkspace>
  );
}

function BlogsManagerContent() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [listMode, setListMode] = useState<ListMode>("active");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<BlogForm>(emptyForm);
  const [cardImage, setCardImage] = useState<File | null>(null);
  const [heroImage, setHeroImage] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchBlogs = useCallback(async () => {
    const path =
      listMode === "trash"
        ? `/blogs/deleted?page=${page}&limit=10`
        : `/blogs?page=${page}&limit=10`;
    return parsePaginatedPayload(await adminApi(path), "blogs", mapBlog);
  }, [listMode, page]);

  const loadBlogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchBlogs();
      setBlogs(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load blogs.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchBlogs]);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  useEffect(() => {
    void adminApi("/blog-categories?page=1&limit=10")
      .then((res) => {
        if (isRecord(res) && Array.isArray(res.data)) {
          setCategories(
            res.data
              .filter(isRecord)
              .map((cat) => ({
                id: typeof cat.id === "string" ? cat.id : "",
                name: typeof cat.name === "string" ? cat.name : "",
              }))
              .filter((cat) => cat.id && cat.name),
          );
        }
      })
      .catch(() => {
        // Categories can still be entered/selected if available.
      });
  }, []);

  function openCreateForm() {
    setEditingBlog(null);
    setForm({
      ...emptyForm,
      blogDate: todayIso(),
      categoryId: categories[0]?.id ?? "",
    });
    setCardImage(null);
    setHeroImage(null);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(item: BlogPost) {
    setEditingBlog(item);
    setForm({
      title: item.title,
      slug: item.slug,
      categoryId: item.categoryId,
      blogDate: item.blogDate || todayIso(),
      readTimeMinutes:
        item.readTimeMinutes !== null ? String(item.readTimeMinutes) : "",
      shortDescription: item.shortDescription,
      introContent: item.introContent,
      status: item.status,
    });
    setCardImage(null);
    setHeroImage(null);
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
    body.set("title", form.title.trim());
    if (form.slug.trim()) body.set("slug", form.slug.trim());
    body.set("categoryId", form.categoryId.trim());
    body.set("blogDate", form.blogDate);
    if (form.readTimeMinutes.trim()) {
      body.set("readTimeMinutes", form.readTimeMinutes.trim());
    }
    if (form.shortDescription.trim()) {
      body.set("shortDescription", form.shortDescription.trim());
    }
    body.set("introContent", form.introContent.trim());
    body.set("status", form.status);
    if (cardImage) body.set("cardImage", cardImage);
    if (heroImage) body.set("heroImage", heroImage);

    try {
      if (editingBlog) {
        await adminApi(`/blogs/${editingBlog.id}`, {
          method: "PATCH",
          body,
        });
        setSuccessMessage("Blog updated successfully.");
      } else {
        await adminApi("/blogs", {
          method: "POST",
          body,
        });
        setSuccessMessage("Blog created successfully.");
      }
      setIsFormOpen(false);
      setEditingBlog(null);
      await loadBlogs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save blog.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: BlogPost) {
    if (!window.confirm(`Move "${item.title}" to Trash?`)) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/blogs/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Blog moved to Trash.");
      await loadBlogs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete blog.",
      );
    }
  }

  async function handleRestore(item: BlogPost) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/blogs/${item.id}/restore`, { method: "PATCH" });
      setSuccessMessage("Blog restored successfully.");
      await loadBlogs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not restore blog.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <CmsCollectionHeader
        addLabel="Add blog"
        description="Manage articles published on the Modular website."
        eyebrow="Modular website"
        eyebrowColorClass="text-[#58715e]"
        onAdd={openCreateForm}
        showAddButton={listMode === "active" && !isFormOpen}
        title="Blogs"
      />

      {!isFormOpen ? (
        <ListModeToggle
          label="Blogs list view"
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
                {editingBlog ? "Edit blog" : "Create blog"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Publish an article for the Modular website.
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
              Title
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, title: e.target.value }))
                }
                required
                value={form.title}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              URL slug (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) =>
                  setForm((c) => ({ ...c, slug: e.target.value }))
                }
                placeholder="auto-generated-from-title"
                value={form.slug}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Category
              {categories.length > 0 ? (
                <select
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, categoryId: e.target.value }))
                  }
                  required
                  value={form.categoryId}
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                  onChange={(e) =>
                    setForm((c) => ({ ...c, categoryId: e.target.value }))
                  }
                  placeholder="Category UUID"
                  required
                  value={form.categoryId}
                />
              )}
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Publication date
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                onChange={(e) =>
                  setForm((c) => ({ ...c, blogDate: e.target.value }))
                }
                required
                type="date"
                value={form.blogDate}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Read time (minutes)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                min={1}
                onChange={(e) =>
                  setForm((c) => ({ ...c, readTimeMinutes: e.target.value }))
                }
                type="number"
                value={form.readTimeMinutes}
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
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Short description (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                onChange={(e) =>
                  setForm((c) => ({ ...c, shortDescription: e.target.value }))
                }
                value={form.shortDescription}
              />
            </label>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Intro content
              <textarea
                className="mt-2 min-h-32 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                onChange={(e) =>
                  setForm((c) => ({ ...c, introContent: e.target.value }))
                }
                required
                value={form.introContent}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Card image (optional)
              <input
                accept="image/avif,image/jpeg,image/png,image/webp"
                className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
                onChange={(e) => setCardImage(e.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              Hero image (optional)
              <input
                accept="image/avif,image/jpeg,image/png,image/webp"
                className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
                onChange={(e) => setHeroImage(e.target.files?.[0] ?? null)}
                type="file"
              />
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
                  : editingBlog
                    ? "Save changes"
                    : "Create blog"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
          <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#332e30]">
                {listMode === "trash" ? "Trash" : "Blogs"}
              </h2>
              <p className="mt-1 text-xs text-[#8b8285]">
                {total} {listMode === "trash" ? "deleted " : ""}article
                {total === 1 ? "" : "s"}
              </p>
            </div>
            <FileText className="size-5 text-[#8b8285]" />
          </div>

          {isLoading ? (
            <p
              className="px-5 py-10 text-center text-sm text-[#777173]"
              role="status"
            >
              Loading blogs...
            </p>
          ) : blogs.length === 0 ? (
            <EmptyListState
              icon={<FileText className="size-8" />}
              message={
                listMode === "trash" ? "Trash is empty" : "No blogs found"
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full table-fixed text-left">
                  <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                    <tr>
                      <th className="w-[38%] px-4 py-3" scope="col">
                        Title
                      </th>
                      <th
                        className="hidden w-[20%] px-4 py-3 sm:table-cell"
                        scope="col"
                      >
                        Category
                      </th>
                      <th
                        className="hidden w-[16%] px-4 py-3 md:table-cell"
                        scope="col"
                      >
                        Date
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
                    {blogs.map((item) => (
                      <tr className="align-top" key={item.id}>
                        <th
                          className="break-words px-4 py-4 font-semibold text-[#332e30]"
                          scope="row"
                        >
                          {item.title}
                        </th>
                        <td className="hidden px-4 py-4 text-[#554d4f] sm:table-cell">
                          {item.categoryName}
                        </td>
                        <td className="hidden px-4 py-4 text-[#716a6c] md:table-cell">
                          {item.blogDate || "—"}
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {listMode === "trash" ? (
                              <button
                                aria-label={`Restore ${item.title}`}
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
                                  aria-label={`Edit ${item.title}`}
                                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                  onClick={() => openEditForm(item)}
                                  title="Edit"
                                  type="button"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  aria-label={`Move ${item.title} to Trash`}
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
