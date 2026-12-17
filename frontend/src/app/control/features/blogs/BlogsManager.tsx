"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { FileText, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  CONTENT_STATUS_OPTIONS,
  ControlSelect,
} from "../../components/ControlSelect";
import { ImageUploadField } from "../../components/ImageUploadField";
import { RichTextEditor } from "../../components/RichTextEditor";
import { BlogCategoriesSection } from "./BlogCategoriesSection";
import {
  BlogBlocksSection,
  mapBlogBlock,
  type BlogBlockItem,
} from "./BlogBlocksSection";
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
  cardImageUrl: string | null;
  heroImageUrl: string | null;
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

type DraftBlockForm = {
  heading: string;
  shortDescription: string;
  content: string;
  imageCaption: string;
  displayOrder: string;
  imageFile: File | null;
};

const emptyDraftBlock = (order: number): DraftBlockForm => ({
  heading: "",
  shortDescription: "",
  content: "",
  imageCaption: "",
  displayOrder: String(order),
  imageFile: null,
});

const todayIso = () => new Date().toISOString().slice(0, 10);

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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
    cardImageUrl:
      typeof entry.cardImageUrl === "string" ? entry.cardImageUrl : null,
    heroImageUrl:
      typeof entry.heroImageUrl === "string" ? entry.heroImageUrl : null,
    status:
      entry.status === "published" || entry.status === "archived"
        ? entry.status
        : "draft",
  };
}

export function BlogsManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <BlogsManagerContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function BlogsManagerContent() {
  const confirm = useConfirm();
  const { action, editId, tab, listMode, setQueryParams } =
    useCmsRouteParams();
  const activeTab: "blogs" | "categories" =
    tab === "categories" ? "categories" : "blogs";
  const isCategoryFormOpen =
    activeTab === "categories" &&
    (action === "create" || (action === "edit" && Boolean(editId)));
  const isFormOpen =
    activeTab === "blogs" &&
    (action === "create" || (action === "edit" && Boolean(editId)));

  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [blocks, setBlocks] = useState<BlogBlockItem[]>([]);
  const [draftBlocks, setDraftBlocks] = useState<DraftBlockForm[]>([]);
  const [isQuickCategoryOpen, setIsQuickCategoryOpen] = useState(false);
  const [quickCategoryName, setQuickCategoryName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [form, setForm] = useState<BlogForm>(emptyForm);
  const [cardImage, setCardImage] = useState<File | null>(null);
  const [heroImage, setHeroImage] = useState<File | null>(null);
  const [removeCardImage, setRemoveCardImage] = useState(false);
  const [removeHeroImage, setRemoveHeroImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const fetchBlogs = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active") {
      if (statusFilter) query.set("status", statusFilter);
      if (categoryFilter) query.set("categoryId", categoryFilter);
    }
    const path =
      listMode === "trash"
        ? `/blogs/deleted?${query.toString()}`
        : `/blogs?${query.toString()}`;
    return parsePaginatedPayload(await adminApi(path), "blogs", mapBlog);
  }, [categoryFilter, debouncedSearch, listMode, page, statusFilter]);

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

  const loadCategories = useCallback(async () => {
    try {
      const res = await adminApi(
        "/blog-categories?status=published&page=1&limit=100",
      );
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
    } catch {
      // Categories can still be created inline or in the Blog categories tab.
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const loadBlogBlocks = useCallback(async (blogId: string) => {
    try {
      const res = await adminApi(`/blogs/${encodeURIComponent(blogId)}`);
      if (isRecord(res) && isRecord(res.data)) {
        const rawBlocks = Array.isArray(res.data.contentBlocks)
          ? res.data.contentBlocks
          : Array.isArray(res.data.blocks)
            ? res.data.blocks
            : null;
        if (rawBlocks) {
          setBlocks(
            rawBlocks
              .filter(isRecord)
              .map(mapBlogBlock)
              .sort((a, b) => a.displayOrder - b.displayOrder),
          );
          return;
        }
      }
      setBlocks([]);
    } catch {
      setBlocks([]);
    }
  }, []);

  useEffect(() => {
    if (activeTab !== "blogs") return;
    if (action === "create") {
      setEditingBlog(null);
      setIsSlugManuallyEdited(false);
      setBlocks([]);
      setDraftBlocks([]);
      setForm({
        ...emptyForm,
        blogDate: todayIso(),
        categoryId: categories[0]?.id ?? "",
      });
      setCardImage(null);
      setHeroImage(null);
      return;
    }
    if (action === "edit" && editId) {
      if (editingBlog?.id === editId) return;
      let cancelled = false;
      void adminApi(`/blogs/${encodeURIComponent(editId)}`)
        .then((res) => {
          if (cancelled) return;
          if (isRecord(res) && isRecord(res.data)) {
            const loaded = mapBlog(res.data);
            setEditingBlog(loaded);
            setIsSlugManuallyEdited(true);
            setForm({
              title: loaded.title,
              slug: loaded.slug,
              categoryId: loaded.categoryId,
              blogDate: loaded.blogDate || todayIso(),
              readTimeMinutes:
                loaded.readTimeMinutes !== null
                  ? String(loaded.readTimeMinutes)
                  : "",
              shortDescription: loaded.shortDescription,
              introContent: loaded.introContent,
              status: loaded.status,
            });
            setCardImage(null);
            setHeroImage(null);
            const rawBlocks = Array.isArray(res.data.contentBlocks)
              ? res.data.contentBlocks
              : Array.isArray(res.data.blocks)
                ? res.data.blocks
                : null;
            if (rawBlocks) {
              setBlocks(
                rawBlocks
                  .filter(isRecord)
                  .map(mapBlogBlock)
                  .sort((a, b) => a.displayOrder - b.displayOrder),
              );
            }
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load blog.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingBlog) {
      setEditingBlog(null);
      setBlocks([]);
    }
  }, [action, activeTab, categories, editId, editingBlog]);

  function openCreateForm() {
    setEditingBlog(null);
    setIsSlugManuallyEdited(false);
    setDraftBlocks([]);
    setForm({
      ...emptyForm,
      blogDate: todayIso(),
      categoryId: categories[0]?.id ?? "",
    });
    setCardImage(null);
    setHeroImage(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(item: BlogPost) {
    setEditingBlog(null);
    setBlocks([]);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  function closeForm() {
    setEditingBlog(null);
    setBlocks([]);
    setDraftBlocks([]);
    setCardImage(null);
    setHeroImage(null);
    setRemoveCardImage(false);
    setRemoveHeroImage(false);
    setIsQuickCategoryOpen(false);
    setQuickCategoryName("");
    setQueryParams({ action: null, id: null });
  }

  async function handleQuickCreateCategory() {
    const name = quickCategoryName.trim();
    if (!name) return;
    setIsCreatingCategory(true);
    setErrorMessage("");
    try {
      const res = await adminApi("/blog-categories", {
        method: "POST",
        body: JSON.stringify({ name, status: "published" }),
      });
      await loadCategories();
      if (isRecord(res) && isRecord(res.data) && typeof res.data.id === "string") {
        setForm((c) => ({ ...c, categoryId: res.data && isRecord(res.data) && typeof res.data.id === "string" ? res.data.id : c.categoryId }));
      }
      setQuickCategoryName("");
      setIsQuickCategoryOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not create blog category.",
      );
    } finally {
      setIsCreatingCategory(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const hasPlainText = (value: string) =>
      value
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .trim().length > 0;

    if (!hasPlainText(form.introContent)) {
      setErrorMessage("Intro content cannot be empty.");
      setIsSaving(false);
      return;
    }
    if (!editingBlog && draftBlocks.some((block) => !hasPlainText(block.content))) {
      setErrorMessage("Each content block must have content.");
      setIsSaving(false);
      return;
    }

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
    if (!editingBlog && draftBlocks.length > 0) {
      body.set(
        "blocks",
        JSON.stringify(
          draftBlocks.map((block, index) => ({
            heading: block.heading.trim(),
            ...(block.shortDescription.trim()
              ? { shortDescription: block.shortDescription.trim() }
              : {}),
            ...(block.imageCaption.trim()
              ? { imageCaption: block.imageCaption.trim() }
              : {}),
            content: block.content.trim(),
            displayOrder: Number(block.displayOrder) || index + 1,
          })),
        ),
      );
      draftBlocks.forEach((block, index) => {
        if (block.imageFile) {
          body.set(`blockImage_${index}`, block.imageFile);
        }
      });
    }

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
      closeForm();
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
    if (!(await confirm(`Move "${item.title}" to Trash?`))) return;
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

  const sectionTabs = (
    <div
      aria-label="Blogs section"
      className="inline-flex w-auto self-start rounded-md border border-[#e6dfe0] bg-white p-1"
      role="tablist"
    >
      <button
        aria-selected={activeTab === "blogs"}
        className={`rounded px-2.5 py-1.5 text-center text-xs font-medium transition sm:px-3.5 sm:text-sm ${
          activeTab === "blogs"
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
        Blogs
      </button>
      <button
        aria-selected={activeTab === "categories"}
        className={`rounded px-2.5 py-1.5 text-center text-xs font-medium transition sm:px-3.5 sm:text-sm ${
          activeTab === "categories"
            ? "bg-[#f8eef1] text-[#921f40]"
            : "text-[#716a6c] hover:bg-[#faf8f8]"
        }`}
        onClick={() => {
          setQueryParams({
            tab: "categories",
            action: null,
            id: null,
            mode: null,
          });
        }}
        role="tab"
        type="button"
      >
        Blog categories
      </button>
    </div>
  );

  return (
    <>
      <CmsCollectionHeader
        addLabel={activeTab === "categories" ? "Add category" : "Add blog"}
        description="Manage blog categories, articles, and content blocks for the Modular website."
        eyebrow="Modular website"
        eyebrowColorClass="text-[#58715e]"
        onAdd={() => {
          if (activeTab === "categories") {
            setQueryParams({ tab: "categories", action: "create", id: null });
          } else {
            openCreateForm();
          }
        }}
        showAddButton={
          activeTab === "categories"
            ? !isCategoryFormOpen
            : listMode === "active" && !isFormOpen
        }
        title="Blogs"
      />

      {activeTab === "categories" ? (
        <BlogCategoriesSection
          onCategoriesChanged={() => void loadCategories()}
          tabsSlot={sectionTabs}
        />
      ) : (
        <>
          {!isFormOpen ? (
            <ListControlsRow>
              <div className="order-1 flex w-full flex-wrap items-center justify-between gap-2 xl:w-auto xl:shrink-0 xl:justify-start">
                {sectionTabs}
                <ListModeToggle
                  label="Blogs list view"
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
                searchPlaceholder="Search blogs..."
                status={statusFilter}
              >
                {listMode === "active" ? (
                  <ControlSelect
                    ariaLabel="Filter by category"
                    buttonClassName="h-9 w-full min-w-0 sm:h-10 sm:min-w-[10.5rem]"
                    className="min-w-0 w-full sm:w-auto"
                    onChange={(nextValue) => {
                      setCategoryFilter(nextValue);
                      setPage(1);
                    }}
                    options={[
                      { value: "", label: "All categories" },
                      ...categories.map((cat) => ({
                        value: cat.id,
                        label: cat.name,
                      })),
                    ]}
                    value={categoryFilter}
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
        <>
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
              Title
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setForm((c) => ({
                    ...c,
                    title: nextTitle,
                    slug:
                      !editingBlog && !isSlugManuallyEdited
                        ? slugifyTitle(nextTitle)
                        : c.slug,
                  }));
                }}
                required
                value={form.title}
              />
            </label>
            <label className="text-sm font-medium text-[#383234]">
              URL slug (optional)
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                maxLength={255}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  setIsSlugManuallyEdited(nextSlug.trim().length > 0);
                  setForm((c) => ({ ...c, slug: nextSlug }));
                }}
                placeholder="auto-generated-from-title"
                value={form.slug}
              />
            </label>
            <div className="text-sm font-medium text-[#383234]">
              <div className="flex items-center justify-between gap-2">
                <span>Category</span>
                <button
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#921f40] hover:underline"
                  onClick={() => setIsQuickCategoryOpen((prev) => !prev)}
                  type="button"
                >
                  <Plus className="size-3.5" />
                  {isQuickCategoryOpen ? "Cancel" : "New category"}
                </button>
              </div>
              {isQuickCategoryOpen ? (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    className="h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    maxLength={100}
                    onChange={(e) => setQuickCategoryName(e.target.value)}
                    placeholder="e.g. Interior Architecture"
                    value={quickCategoryName}
                  />
                  <button
                    className="h-11 shrink-0 rounded-md bg-[#ac2a4e] px-4 text-xs font-semibold text-white hover:bg-[#8f1f3e] disabled:opacity-60"
                    disabled={isCreatingCategory || !quickCategoryName.trim()}
                    onClick={() => void handleQuickCreateCategory()}
                    type="button"
                  >
                    {isCreatingCategory ? "Adding..." : "Add"}
                  </button>
                </div>
              ) : (
                <ControlSelect
                  ariaLabel="Category"
                  className="mt-2"
                  onChange={(nextValue) =>
                    setForm((c) => ({ ...c, categoryId: nextValue }))
                  }
                  options={[
                    { value: "", label: "Select category" },
                    ...categories.map((cat) => ({
                      value: cat.id,
                      label: cat.name,
                    })),
                  ]}
                  required
                  value={form.categoryId}
                />
              )}
            </div>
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
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-medium text-[#383234]">
                Intro content
              </p>
              <RichTextEditor
                ariaLabel="Intro content"
                compact
                content={form.introContent}
                onChange={(html) =>
                  setForm((c) => ({ ...c, introContent: html }))
                }
              />
            </div>
            <ImageUploadField
              existingUrl={editingBlog?.cardImageUrl ?? null}
              file={cardImage}
              isRemoved={removeCardImage}
              label="Card image"
              onFileChange={setCardImage}
              onRemoveExistingChange={setRemoveCardImage}
              required={!editingBlog || removeCardImage}
            />
            <ImageUploadField
              existingUrl={editingBlog?.heroImageUrl ?? null}
              file={heroImage}
              isRemoved={removeHeroImage}
              label="Hero image (optional)"
              onFileChange={setHeroImage}
              onRemoveExistingChange={setRemoveHeroImage}
            />
            {!editingBlog ? (
              <div className="space-y-4 border-t border-[#f0ebeb] pt-5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#292526]">
                      Content blocks ({draftBlocks.length})
                    </h3>
                    <p className="text-xs text-[#777173]">
                      Add structured sections and images to create with this
                      blog in one request.
                    </p>
                  </div>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                    onClick={() =>
                      setDraftBlocks((current) => [
                        ...current,
                        emptyDraftBlock(current.length + 1),
                      ])
                    }
                    type="button"
                  >
                    <Plus className="size-3.5" />
                    Add content block
                  </button>
                </div>

                {draftBlocks.map((block, index) => (
                  <fieldset
                    className="grid gap-4 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 sm:grid-cols-2"
                    key={index}
                  >
                    <div className="flex items-center justify-between sm:col-span-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#921f40]">
                        Block {index + 1}
                      </span>
                      <button
                        aria-label={`Remove block ${index + 1}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#a45a5a] hover:bg-red-50"
                        onClick={() =>
                          setDraftBlocks((current) =>
                            current.filter((_, itemIdx) => itemIdx !== index),
                          )
                        }
                        type="button"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>
                    <label className="text-sm font-medium text-[#383234]">
                      Heading
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                        maxLength={255}
                        onChange={(e) =>
                          setDraftBlocks((current) =>
                            current.map((item, itemIdx) =>
                              itemIdx === index
                                ? { ...item, heading: e.target.value }
                                : item,
                            ),
                          )
                        }
                        required
                        value={block.heading}
                      />
                    </label>
                    <label className="text-sm font-medium text-[#383234]">
                      Display order
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                        min={1}
                        onChange={(e) =>
                          setDraftBlocks((current) =>
                            current.map((item, itemIdx) =>
                              itemIdx === index
                                ? { ...item, displayOrder: e.target.value }
                                : item,
                            ),
                          )
                        }
                        required
                        type="number"
                        value={block.displayOrder}
                      />
                    </label>
                    <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                      Short description (optional)
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                        onChange={(e) =>
                          setDraftBlocks((current) =>
                            current.map((item, itemIdx) =>
                              itemIdx === index
                                ? {
                                    ...item,
                                    shortDescription: e.target.value,
                                  }
                                : item,
                            ),
                          )
                        }
                        value={block.shortDescription}
                      />
                    </label>
                    <div className="sm:col-span-2">
                      <p className="mb-2 text-sm font-medium text-[#383234]">
                        Content
                      </p>
                      <RichTextEditor
                        ariaLabel={`Block ${index + 1} content`}
                        compact
                        content={block.content}
                        onChange={(html) =>
                          setDraftBlocks((current) =>
                            current.map((item, itemIdx) =>
                              itemIdx === index
                                ? { ...item, content: html }
                                : item,
                            ),
                          )
                        }
                      />
                    </div>
                    <ImageUploadField
                      file={block.imageFile}
                      label="Block image (optional)"
                      onFileChange={(file) =>
                        setDraftBlocks((current) =>
                          current.map((item, itemIdx) =>
                            itemIdx === index
                              ? { ...item, imageFile: file }
                              : item,
                          ),
                        )
                      }
                    />
                    <label className="text-sm font-medium text-[#383234]">
                      Image caption (requires image)
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm"
                        onChange={(e) =>
                          setDraftBlocks((current) =>
                            current.map((item, itemIdx) =>
                              itemIdx === index
                                ? { ...item, imageCaption: e.target.value }
                                : item,
                            ),
                          )
                        }
                        value={block.imageCaption}
                      />
                    </label>
                  </fieldset>
                ))}
              </div>
            ) : null}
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
                  : editingBlog
                    ? "Save changes"
                    : "Create blog"}
              </button>
            </div>
          </form>
        </section>
        {editingBlog ? (
          <BlogBlocksSection
            blocks={blocks}
            blogId={editingBlog.id}
            onBlocksChange={setBlocks}
          />
        ) : null}
        </>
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
              <div className="divide-y divide-[#f0ebeb] lg:hidden">
                {blogs.map((item) => (
                  <article className="space-y-3 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-[#332e30]">
                          {item.title}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                          <StatusBadge status={item.status} />
                          <span>{item.categoryName}</span>
                          {item.blogDate ? <span>· {item.blogDate}</span> : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {listMode === "trash" ? (
                          <button
                            aria-label={`Restore ${item.title}`}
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
                              aria-label={`Edit ${item.title}`}
                              className="grid size-9 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                              onClick={() => openEditForm(item)}
                              type="button"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              aria-label={`Move ${item.title} to Trash`}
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
      )}
    </>
  );
}
