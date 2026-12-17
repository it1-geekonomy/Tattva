"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Plus, Trash2 } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import {
  ListControlsRow,
  ListFilterBar,
  useCmsRouteParams,
  useDebouncedValue,
} from "../../components/CmsCollectionShell";
import { adminApi, isRecord } from "../../lib/admin-api";
import type { SiteType } from "../../lib/collections";
import { FaqEditor } from "./FaqEditor";
import { FaqList } from "./FaqList";
import {
  emptyCreateItem,
  emptyFaqForm,
  parseFaqPage,
  type Faq,
  type FaqCreateItemForm,
  type FaqForm,
  type ListMode,
} from "./faq-types";

export function FaqsManager({ siteType }: { siteType: SiteType }) {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <FaqsManagerContent siteType={siteType} />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function FaqsManagerContent({ siteType }: { siteType: SiteType }) {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [form, setForm] = useState<FaqForm>(emptyFaqForm);
  const [createItems, setCreateItems] = useState<FaqCreateItemForm[]>([
    emptyCreateItem(1),
  ]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchFaqs = useCallback(async () => {
    const query = new URLSearchParams({
      siteType,
      page: String(page),
      limit: "10",
      ...(listMode === "trash" ? { onlyDeleted: "true" } : {}),
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active" && statusFilter) {
      query.set("status", statusFilter);
    }
    return parseFaqPage(await adminApi(`/faqs?${query.toString()}`));
  }, [debouncedSearch, listMode, page, siteType, statusFilter]);

  useEffect(() => {
    let active = true;
    void fetchFaqs()
      .then((loadedFaqs) => {
        if (!active) return;
        if (page > loadedFaqs.totalPages) {
          setTotalPages(loadedFaqs.totalPages);
          setPage(Math.max(1, loadedFaqs.totalPages));
          return;
        }
        setFaqs(loadedFaqs.items);
        setTotal(loadedFaqs.total);
        setTotalPages(loadedFaqs.totalPages);
        setErrorMessage("");
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load FAQs.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchFaqs, page]);

  async function refreshFaqs() {
    setIsLoading(true);
    try {
      const loadedFaqs = await fetchFaqs();
      if (page > loadedFaqs.totalPages) {
        setTotalPages(loadedFaqs.totalPages);
        setPage(Math.max(1, loadedFaqs.totalPages));
        return;
      }
      setFaqs(loadedFaqs.items);
      setTotal(loadedFaqs.total);
      setTotalPages(loadedFaqs.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load FAQs.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (action === "create") {
      setEditingFaq(null);
      setForm({ ...emptyFaqForm });
      setCreateItems([emptyCreateItem(1)]);
      return;
    }
    if (action === "edit" && editId) {
      if (editingFaq?.id === editId) return;
      const found = faqs.find((item) => item.id === editId);
      if (found) {
        setEditingFaq(found);
        setForm({
          question: found.question,
          answer: found.answer,
          displayOrder: String(found.displayOrder),
          status: found.status,
        });
        return;
      }
      if (!isLoading) {
        void adminApi(`/faqs/${encodeURIComponent(editId)}`)
          .then((res) => {
            if (isRecord(res) && isRecord(res.data)) {
              const d = res.data;
              const loaded: Faq = {
                id: typeof d.id === "string" ? d.id : editId,
                question: typeof d.question === "string" ? d.question : "",
                answer: typeof d.answer === "string" ? d.answer : "",
                displayOrder:
                  typeof d.displayOrder === "number" ? d.displayOrder : 1,
                status:
                  d.status === "published" || d.status === "archived"
                    ? d.status
                    : "draft",
                deletedAt: typeof d.deletedAt === "string" ? d.deletedAt : null,
              };
              setEditingFaq(loaded);
              setForm({
                question: loaded.question,
                answer: loaded.answer,
                displayOrder: String(loaded.displayOrder),
                status: loaded.status,
              });
            }
          })
          .catch((error: unknown) => {
            setErrorMessage(
              error instanceof Error ? error.message : "Could not load FAQ.",
            );
          });
      }
    } else if (editingFaq) {
      setEditingFaq(null);
    }
  }, [action, editId, editingFaq, faqs, isLoading]);

  function openCreateForm() {
    setEditingFaq(null);
    setForm({ ...emptyFaqForm });
    setCreateItems([emptyCreateItem(1)]);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(faq: Faq) {
    setEditingFaq(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      displayOrder: String(faq.displayOrder),
      status: faq.status,
    });
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: faq.id });
  }

  function closeForm() {
    setEditingFaq(null);
    setQueryParams({ action: null, id: null });
  }

  function updateField<K extends keyof FaqForm>(key: K, value: FaqForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateCreateItem<K extends keyof FaqCreateItemForm>(
    index: number,
    key: K,
    value: FaqCreateItemForm[K],
  ) {
    setCreateItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    );
  }

  function addCreateItem() {
    setCreateItems((current) => {
      const nextOrder =
        Math.max(0, ...current.map((item) => Number(item.displayOrder) || 0)) +
        1;
      return [...current, emptyCreateItem(nextOrder)];
    });
  }

  function removeCreateItem(index: number) {
    setCreateItems((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const invalidCreateItem = createItems.some(
      (item) => !item.question.trim() || !item.answer.trim(),
    );
    if (
      editingFaq
        ? !form.question.trim() || !form.answer.trim()
        : invalidCreateItem
    ) {
      setErrorMessage("Enter a question and answer for every FAQ.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingFaq) {
        await adminApi(`/faqs/${encodeURIComponent(editingFaq.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            siteType,
            question: form.question.trim(),
            answer: form.answer.trim(),
            displayOrder: Number(form.displayOrder),
            status: form.status,
          }),
        });
      } else {
        await adminApi("/faqs", {
          method: "POST",
          body: JSON.stringify({
            siteType,
            status: form.status,
            items: createItems.map((item) => ({
              question: item.question.trim(),
              answer: item.answer.trim(),
              displayOrder: Number(item.displayOrder),
            })),
          }),
        });
      }
      setSuccessMessage(
        editingFaq
          ? "FAQ updated successfully."
          : `${createItems.length} FAQ${createItems.length === 1 ? "" : "s"} created successfully.`,
      );
      closeForm();
      await refreshFaqs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save this FAQ.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteFaq(faq: Faq) {
    if (!(await confirm(`Move this FAQ to Trash?\n\n${faq.question}`))) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/faqs/${encodeURIComponent(faq.id)}`, {
        method: "DELETE",
      });
      setSuccessMessage("FAQ moved to Trash.");
      await refreshFaqs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete this FAQ.",
      );
    }
  }

  async function restoreFaq(faq: Faq) {
    setRestoringId(faq.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/faqs/${encodeURIComponent(faq.id)}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("FAQ restored successfully.");
      await refreshFaqs();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not restore this FAQ.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
          {siteType} website
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3 sm:mt-2">
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            FAQs
          </h1>
          {listMode === "active" && !isFormOpen ? (
            <button
              className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="size-4" />
              Add FAQ
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Manage questions and answers shown on the {siteType} website.
        </p>
      </header>

      {!isFormOpen ? (
        <ListControlsRow>
          <div
            aria-label="FAQ list view"
            className="inline-flex self-start rounded-md border border-[#e6dfe0] bg-white p-1"
            role="group"
          >
            {(["active", "trash"] as const).map((mode) => (
              <button
                aria-pressed={listMode === mode}
                className={`inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-medium ${
                  listMode === mode
                    ? "bg-[#f8eef1] text-[#921f40]"
                    : "text-[#716a6c] hover:bg-[#faf8f8]"
                }`}
                key={mode}
                onClick={() => {
                  setPage(1);
                  setIsLoading(true);
                  setQueryParams({
                    mode: mode === "trash" ? "trash" : null,
                    action: null,
                    id: null,
                  });
                }}
                type="button"
              >
                {mode === "trash" ? <Trash2 className="size-4" /> : null}
                {mode === "active" ? "Active" : "Trash"}
              </button>
            ))}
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
            searchPlaceholder="Search FAQs..."
            status={statusFilter}
          />
        </ListControlsRow>
      ) : null}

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
        <FaqEditor
          createItems={createItems}
          editingFaq={editingFaq}
          form={form}
          isSaving={isSaving}
          onAddCreateItem={addCreateItem}
          onChangeCreateItem={updateCreateItem}
          onChangeField={updateField}
          onClose={closeForm}
          onRemoveCreateItem={removeCreateItem}
          onSubmit={handleSubmit}
          siteType={siteType}
        />
      ) : null}

      {!isFormOpen ? (
        <FaqList
          errorMessage={errorMessage}
          faqs={faqs}
          isLoading={isLoading}
          listMode={listMode}
          onDelete={deleteFaq}
          onEdit={openEditForm}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            setIsLoading(true);
          }}
          onRestore={restoreFaq}
          page={page}
          restoringId={restoringId}
          total={total}
          totalPages={totalPages}
        />
      ) : null}
    </>
  );
}
