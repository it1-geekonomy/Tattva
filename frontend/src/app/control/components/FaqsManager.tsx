"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CircleHelp, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "./ControlWorkspace";
import { adminApi, isRecord } from "../lib/admin-api";
import type { SiteType } from "../lib/collections";

type ContentStatus = "draft" | "published" | "archived";
type ListMode = "active" | "trash";

type Faq = {
  id: string;
  question: string;
  answer: string;
  displayOrder: number;
  status: ContentStatus;
  deletedAt: string | null;
};

type FaqForm = {
  question: string;
  answer: string;
  displayOrder: string;
  status: ContentStatus;
};

type FaqCreateItemForm = Omit<FaqForm, "status">;

type FaqPage = {
  items: Faq[];
  page: number;
  total: number;
  totalPages: number;
};

const emptyForm: FaqForm = {
  question: "",
  answer: "",
  displayOrder: "1",
  status: "draft",
};

function emptyCreateItem(displayOrder: number): FaqCreateItemForm {
  return {
    question: "",
    answer: "",
    displayOrder: String(displayOrder),
  };
}

function isContentStatus(value: unknown): value is ContentStatus {
  return value === "draft" || value === "published" || value === "archived";
}

function parseFaqPage(payload: unknown): FaqPage {
  const faqs = isRecord(payload) ? payload.data : undefined;
  const meta = isRecord(payload) ? payload.meta : undefined;
  if (
    !Array.isArray(faqs) ||
    !isRecord(meta) ||
    typeof meta.page !== "number" ||
    typeof meta.total !== "number" ||
    typeof meta.totalPages !== "number"
  ) {
    throw new Error("The FAQs API returned an unexpected response.");
  }

  const items = faqs.map((faq) => {
    if (
      !isRecord(faq) ||
      typeof faq.id !== "string" ||
      typeof faq.question !== "string" ||
      typeof faq.answer !== "string" ||
      typeof faq.displayOrder !== "number" ||
      !isContentStatus(faq.status) ||
      (typeof faq.deletedAt !== "string" && faq.deletedAt !== null)
    ) {
      throw new Error("The FAQs API returned an incomplete record.");
    }

    return {
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      displayOrder: faq.displayOrder,
      status: faq.status,
      deletedAt: faq.deletedAt,
    };
  });

  return {
    items,
    page: meta.page,
    total: meta.total,
    totalPages: meta.totalPages,
  };
}

export function FaqsManager({ siteType }: { siteType: SiteType }) {
  return (
    <ControlWorkspace>
      {() => <FaqsManagerContent siteType={siteType} />}
    </ControlWorkspace>
  );
}

function FaqsManagerContent({ siteType }: { siteType: SiteType }) {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [listMode, setListMode] = useState<ListMode>("active");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [form, setForm] = useState<FaqForm>(emptyForm);
  const [createItems, setCreateItems] = useState<FaqCreateItemForm[]>([
    emptyCreateItem(1),
  ]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchFaqs = useCallback(async () => {
    const query = new URLSearchParams({
      siteType,
      page: String(page),
      limit: "20",
      ...(listMode === "trash" ? { onlyDeleted: "true" } : {}),
    });
    return parseFaqPage(await adminApi(`/faqs?${query.toString()}`));
  }, [listMode, page, siteType]);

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

  function openCreateForm() {
    setEditingFaq(null);
    setForm({ ...emptyForm });
    setCreateItems([emptyCreateItem(1)]);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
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
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingFaq(null);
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
    if (!window.confirm(`Move this FAQ to Trash?\n\n${faq.question}`)) return;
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
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#ac2a4e]">
            {siteType} website
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
            FAQs
          </h1>
          <p className="mt-2 text-sm text-[#777173]">
            Manage questions and answers shown on the {siteType} website.
          </p>
        </div>
        {listMode === "active" && !isFormOpen ? (
          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8f1f3e] sm:w-auto"
            onClick={openCreateForm}
            type="button"
          >
            <Plus className="size-4" />
            Add FAQ
          </button>
        ) : null}
      </header>

      {!isFormOpen ? (
        <div
          aria-label="FAQ list view"
          className="mt-6 inline-flex rounded-md border border-[#e6dfe0] bg-white p-1"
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
                setListMode(mode);
                setPage(1);
                setIsLoading(true);
                setIsFormOpen(false);
              }}
              type="button"
            >
              {mode === "trash" ? <Trash2 className="size-4" /> : null}
              {mode === "active" ? "Active" : "Trash"}
            </button>
          ))}
        </div>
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
        <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#292526]">
                {editingFaq ? "Edit FAQ" : "Create FAQs"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                {editingFaq
                  ? `This FAQ belongs to the ${siteType} website.`
                  : `Add one or more FAQs for the ${siteType} website. The website is assigned automatically.`}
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
            {editingFaq ? (
              <>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Question
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    onChange={(event) =>
                      updateField("question", event.target.value)
                    }
                    required
                    value={form.question}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Answer
                  <textarea
                    className="mt-2 min-h-36 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                    onChange={(event) =>
                      updateField("answer", event.target.value)
                    }
                    required
                    value={form.answer}
                  />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Display order
                  <input
                    className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                    min={1}
                    onChange={(event) =>
                      updateField("displayOrder", event.target.value)
                    }
                    required
                    type="number"
                    value={form.displayOrder}
                  />
                </label>
              </>
            ) : (
              <div className="space-y-4 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#383234]">
                    FAQ entries ({createItems.length})
                  </h3>
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#e6dfe0] px-3 text-sm font-medium text-[#921f40] disabled:opacity-50"
                    disabled={isSaving}
                    onClick={addCreateItem}
                    type="button"
                  >
                    <Plus className="size-4" />
                    Add another FAQ
                  </button>
                </div>
                {createItems.map((item, index) => (
                  <fieldset
                    className="grid gap-4 rounded-md border border-[#f0ebeb] p-4 sm:grid-cols-2"
                    key={index}
                  >
                    <legend className="px-1 text-sm font-medium text-[#554d4f]">
                      FAQ {index + 1}
                    </legend>
                    <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                      Question
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                        onChange={(event) =>
                          updateCreateItem(
                            index,
                            "question",
                            event.target.value,
                          )
                        }
                        required
                        value={item.question}
                      />
                    </label>
                    <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                      Answer
                      <textarea
                        className="mt-2 min-h-28 w-full rounded-md border border-[#e7e1e2] px-3 py-2 text-sm leading-6"
                        onChange={(event) =>
                          updateCreateItem(index, "answer", event.target.value)
                        }
                        required
                        value={item.answer}
                      />
                    </label>
                    <label className="text-sm font-medium text-[#383234]">
                      Display order
                      <input
                        className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                        min={1}
                        onChange={(event) =>
                          updateCreateItem(
                            index,
                            "displayOrder",
                            event.target.value,
                          )
                        }
                        required
                        type="number"
                        value={item.displayOrder}
                      />
                    </label>
                    {createItems.length > 1 ? (
                      <button
                        aria-label={`Remove FAQ ${index + 1}`}
                        className="min-h-10 justify-self-start rounded-md px-3 text-sm font-medium text-[#a45a5a] hover:bg-red-50 disabled:opacity-50"
                        disabled={isSaving}
                        onClick={() => removeCreateItem(index)}
                        type="button"
                      >
                        Remove
                      </button>
                    ) : null}
                  </fieldset>
                ))}
              </div>
            )}
            <label className="text-sm font-medium text-[#383234]">
              Status
              <select
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm capitalize"
                onChange={(event) =>
                  updateField("status", event.target.value as ContentStatus)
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
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
              <button
                className="w-full rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 sm:w-auto"
                disabled={isSaving}
                type="submit"
              >
                {isSaving
                  ? "Saving..."
                  : editingFaq
                    ? "Save changes"
                    : `Create ${createItems.length} FAQ${createItems.length === 1 ? "" : "s"}`}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section
        className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white"
        hidden={isFormOpen}
      >
        <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#332e30]">
              {listMode === "trash" ? "Trash" : "FAQs"}
            </h2>
            <p className="mt-1 text-xs text-[#8b8285]">
              {total} {listMode === "trash" ? "deleted " : ""}FAQ
              {total === 1 ? "" : "s"}
            </p>
          </div>
          <CircleHelp className="size-5 text-[#8b8285]" />
        </div>
        {isLoading ? (
          <p
            className="px-5 py-10 text-center text-sm text-[#777173]"
            role="status"
          >
            Loading FAQs...
          </p>
        ) : faqs.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <CircleHelp className="mx-auto size-8 text-[#b8aeb0]" />
            <p className="mt-3 text-sm font-medium text-[#554d4f]">
              {listMode === "trash" ? "Trash is empty" : "No FAQs found"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#f0ebeb]">
            {faqs.map((faq) => (
              <article
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start"
                key={faq.id}
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-[#332e30]">
                    {faq.question}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#716a6c]">
                    {faq.answer}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#82797b]">
                    <span className="rounded-full bg-[#f8eef1] px-2.5 py-1 font-medium capitalize text-[#921f40]">
                      {faq.status}
                    </span>
                    <span>Order {faq.displayOrder}</span>
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-[#f5f1f1] pt-2 sm:border-0 sm:pt-0">
                  {listMode === "trash" ? (
                    <button
                      aria-label={`Restore FAQ: ${faq.question}`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                      disabled={restoringId === faq.id}
                      onClick={() => void restoreFaq(faq)}
                      type="button"
                    >
                      <RotateCcw className="size-4" />
                      {restoringId === faq.id ? "Restoring..." : "Restore"}
                    </button>
                  ) : (
                    <>
                      <button
                        aria-label={`Edit FAQ: ${faq.question}`}
                        className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                        onClick={() => openEditForm(faq)}
                        type="button"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        aria-label={`Move FAQ to Trash: ${faq.question}`}
                        className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                        onClick={() => void deleteFaq(faq)}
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
        )}
        {!isLoading && !errorMessage && totalPages > 1 ? (
          <div className="flex flex-col gap-3 border-t border-[#f0ebeb] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-[#82797b]">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                className="min-h-10 rounded-md border border-[#e6dfe0] px-3 text-sm text-[#554d4f] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={page <= 1 || isLoading}
                onClick={() => {
                  setPage((current) => Math.max(1, current - 1));
                  setIsLoading(true);
                }}
                type="button"
              >
                Previous
              </button>
              <button
                className="min-h-10 rounded-md border border-[#e6dfe0] px-3 text-sm text-[#554d4f] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={page >= totalPages || isLoading}
                onClick={() => {
                  setPage((current) => Math.min(totalPages, current + 1));
                  setIsLoading(true);
                }}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
