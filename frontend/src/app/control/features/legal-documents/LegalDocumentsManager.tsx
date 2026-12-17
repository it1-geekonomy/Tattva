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
import {
  ListControlsRow,
  ListFilterBar,
  PaginationFooter,
  parsePaginatedPayload,
  useCmsRouteParams,
  useDebouncedValue,
} from "../../components/CmsCollectionShell";
import { RichTextEditor } from "../../components/RichTextEditor";
import { adminApi, isRecord } from "../../lib/admin-api";

type LegalDocumentType = "terms_and_conditions" | "privacy_policy";
type LegalDocumentStatus = "draft" | "published" | "archived";

type LegalDocument = {
  id: string;
  title: string;
  content: string;
  status: LegalDocumentStatus;
  updatedAt: string;
  deletedAt: string | null;
};

type DocumentListMode = "active" | "trash";

type LegalDocumentsManagerProps = {
  documentType: LegalDocumentType;
  pageTitle: string;
};

function parseDocumentRecord(document: unknown): LegalDocument {
  if (
    !isRecord(document) ||
    typeof document.id !== "string" ||
    typeof document.title !== "string" ||
    (document.status !== "draft" &&
      document.status !== "published" &&
      document.status !== "archived") ||
    typeof document.updatedAt !== "string" ||
    (typeof document.deletedAt !== "string" && document.deletedAt !== null)
  ) {
    throw new Error(
      "The legal documents API returned an incomplete document record.",
    );
  }

  return {
    id: document.id,
    title: document.title,
    content: typeof document.content === "string" ? document.content : "",
    status: document.status,
    updatedAt: document.updatedAt,
    deletedAt: document.deletedAt,
  };
}

function parseDocuments(payload: unknown): LegalDocument[] {
  const documents = isRecord(payload) ? payload.data : undefined;
  if (!Array.isArray(documents)) {
    throw new Error("The legal documents API returned an unexpected response.");
  }

  return documents.map(parseDocumentRecord);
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

export function LegalDocumentsManager({
  documentType,
  pageTitle,
}: LegalDocumentsManagerProps) {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <LegalDocumentsContent
            documentType={documentType}
            pageTitle={pageTitle}
          />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function LegalDocumentsContent({
  documentType,
  pageTitle,
}: LegalDocumentsManagerProps) {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringDocumentId, setRestoringDocumentId] = useState<string | null>(
    null,
  );
  const [editingDocument, setEditingDocument] = useState<LegalDocument | null>(
    null,
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<LegalDocumentStatus>("draft");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchDocuments = useCallback(async () => {
    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
      type: documentType,
    });
    if (debouncedSearch.trim()) {
      query.set("search", debouncedSearch.trim());
    }
    if (listMode === "active" && statusFilter) {
      query.set("status", statusFilter);
    }
    return parsePaginatedPayload(
      await adminApi(
        `/legal-documents${listMode === "trash" ? "/deleted" : ""}?${query.toString()}`,
      ),
      "legal documents",
      parseDocumentRecord,
    );
  }, [debouncedSearch, documentType, listMode, page, statusFilter]);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await fetchDocuments();
      setDocuments(loaded.items);
      setTotal(loaded.total);
      setTotalPages(loaded.totalPages);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load this legal document.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchDocuments]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    if (action === "create") {
      setEditingDocument(null);
      setTitle(pageTitle);
      setContent("");
      setStatus("draft");
      return;
    }
    if (action === "edit" && editId) {
      if (editingDocument?.id === editId) return;
      let cancelled = false;
      void adminApi(`/legal-documents/${encodeURIComponent(editId)}`)
        .then((payload) => {
          if (cancelled) return;
          if (isRecord(payload)) {
            const loaded = parseDocumentRecord(payload.data);
            setEditingDocument(loaded);
            setTitle(loaded.title);
            setContent(loaded.content);
            setStatus(loaded.status);
          }
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load this legal document.",
          );
        });
      return () => {
        cancelled = true;
      };
    } else if (editingDocument) {
      setEditingDocument(null);
    }
  }, [action, editId, editingDocument, pageTitle]);

  async function refreshDocuments() {
    await loadDocuments();
  }

  function openCreateForm() {
    setEditingDocument(null);
    setTitle(pageTitle);
    setContent("");
    setStatus("draft");
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditForm(document: LegalDocument) {
    setEditingDocument(null);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: document.id });
  }

  function closeForm() {
    setEditingDocument(null);
    setQueryParams({ action: null, id: null });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const plainTextContent = content
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .trim();
    if (!plainTextContent) {
      setErrorMessage("Document content cannot be empty.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await adminApi(
        editingDocument
          ? `/legal-documents/${encodeURIComponent(editingDocument.id)}`
          : "/legal-documents",
        {
          method: editingDocument ? "PATCH" : "POST",
          body: JSON.stringify({
            type: documentType,
            title,
            content,
            status,
          }),
        },
      );
      setSuccessMessage(
        editingDocument
          ? "Document updated successfully."
          : "Document created successfully.",
      );
      closeForm();
      await refreshDocuments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save this document.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteDocument(document: LegalDocument) {
    if (
      !(await confirm({
        title: "Delete document",
        message: `Delete “${document.title}”?`,
        confirmLabel: "Delete",
      }))
    ) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/legal-documents/${encodeURIComponent(document.id)}`, {
        method: "DELETE",
      });
      setSuccessMessage("Document deleted successfully.");
      await refreshDocuments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete this document.",
      );
    }
  }

  async function restoreDocument(document: LegalDocument) {
    setRestoringDocumentId(document.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/legal-documents/${encodeURIComponent(document.id)}/restore`,
        { method: "PATCH" },
      );
      setSuccessMessage("Document restored successfully.");
      await refreshDocuments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not restore this document.",
      );
    } finally {
      setRestoringDocumentId(null);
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
            {pageTitle}
          </h1>
          {listMode === "active" && !isFormOpen ? (
            <button
              className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="size-4" />
              Add document
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
          Manage the document shared by the Premium and Modular websites.
        </p>
      </header>

      <ListControlsRow hidden={isFormOpen}>
        <div
          aria-label="Document list view"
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
          Active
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
          onStatusChange={
            listMode === "active"
              ? (value) => {
                  setStatusFilter(value);
                  setPage(1);
                }
              : undefined
          }
          search={searchQuery}
          searchPlaceholder="Search documents..."
          status={statusFilter}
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
          aria-labelledby="document-form-title"
          className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                className="text-lg font-semibold text-[#292526]"
                id="document-form-title"
              >
                {editingDocument ? "Edit document" : "Create document"}
              </h2>
              <p className="mt-1 text-sm text-[#777173]">
                Write the content and choose whether it should be published.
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

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
              <label className="text-sm font-medium text-[#383234]">
                Title
                <input
                  className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm outline-none focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/10"
                  maxLength={255}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  value={title}
                />
              </label>
              <label className="text-sm font-medium text-[#383234]">
                Status
                <ControlSelect
                  ariaLabel="Status"
                  className="mt-2"
                  onChange={(nextValue) =>
                    setStatus(nextValue as LegalDocumentStatus)
                  }
                  options={CONTENT_STATUS_OPTIONS}
                  value={status}
                />
              </label>
            </div>
            <label className="block text-sm font-medium text-[#383234]">
              Content
              <div className="mt-2 overflow-hidden rounded-md border border-[#e7e1e2] transition focus-within:border-[#ac2a4e] focus-within:ring-2 focus-within:ring-[#ac2a4e]/10">
                <RichTextEditor content={content} onChange={setContent} />
              </div>
              <span className="mt-1 block text-xs font-normal text-[#91888a]">
                Format headings, lists, quotes, and emphasis using the toolbar.
              </span>
            </label>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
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
                  : editingDocument
                    ? "Save changes"
                    : "Create document"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section
        aria-label={`${pageTitle} documents`}
        className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white"
        hidden={isFormOpen}
      >
        <div className="flex items-center justify-between border-b border-[#f0ebeb] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#332e30]">
              {listMode === "trash" ? "Trash" : pageTitle}
            </h2>
            <p className="mt-1 text-xs text-[#8b8285]">
              {total} {listMode === "trash" ? "deleted " : ""}
              document{total === 1 ? "" : "s"}
            </p>
          </div>
          <FileText className="size-5 text-[#8b8285]" />
        </div>

        {isLoading ? (
          <p
            className="px-5 py-10 text-center text-sm text-[#777173]"
            role="status"
          >
            Loading documents...
          </p>
        ) : documents.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileText className="mx-auto size-8 text-[#b8aeb0]" />
            <p className="mt-3 text-sm font-medium text-[#554d4f]">
              {listMode === "trash" ? "Trash is empty" : "No documents found"}
            </p>
            <p className="mt-1 text-xs text-[#8b8285]">
              {listMode === "trash"
                ? "Deleted documents will appear here."
                : "Add a document to publish this page on your websites."}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#f0ebeb] xl:hidden">
              {documents.map((document) => (
                <article className="space-y-3 p-4" key={document.id}>
                  <p className="break-words font-semibold text-[#332e30]">
                    {document.title}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#82797b]">
                    <span
                      className={`rounded-full px-2.5 py-1 font-medium capitalize ${
                        document.status === "published"
                          ? "bg-[#eaf0eb] text-[#58715e]"
                          : document.status === "archived"
                            ? "bg-[#f0eded] text-[#746b6d]"
                            : "bg-[#f5efe5] text-[#946b2d]"
                      }`}
                    >
                      {document.status}
                    </span>
                    <span>
                      {listMode === "trash" ? "Deleted" : "Updated"}{" "}
                      {formatDate(
                        listMode === "trash"
                          ? (document.deletedAt ?? document.updatedAt)
                          : document.updatedAt,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-[#f5f1f1] pt-2">
                    {listMode === "trash" ? (
                      <button
                        aria-label={`Restore ${document.title}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                        disabled={restoringDocumentId === document.id}
                        onClick={() => void restoreDocument(document)}
                        type="button"
                      >
                        <RotateCcw className="size-4" />
                        {restoringDocumentId === document.id
                          ? "Restoring..."
                          : "Restore"}
                      </button>
                    ) : (
                      <>
                        <button
                          aria-label={`Edit ${document.title}`}
                          className="grid size-10 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                          onClick={() => openEditForm(document)}
                          type="button"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          aria-label={`Delete ${document.title}`}
                          className="grid size-10 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                          onClick={() => void deleteDocument(document)}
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
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#faf8f8] text-xs uppercase tracking-wide text-[#8b8285]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Title</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">
                      {listMode === "trash" ? "Deleted" : "Last updated"}
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ebeb]">
                  {documents.map((document) => (
                    <tr className="text-[#554d4f]" key={document.id}>
                      <td className="px-5 py-4 font-medium text-[#332e30]">
                        {document.title}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                            document.status === "published"
                              ? "bg-[#eaf0eb] text-[#58715e]"
                              : document.status === "archived"
                                ? "bg-[#f0eded] text-[#746b6d]"
                                : "bg-[#f5efe5] text-[#946b2d]"
                          }`}
                        >
                          {document.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[#82797b]">
                        {formatDate(
                          listMode === "trash"
                            ? (document.deletedAt ?? document.updatedAt)
                            : document.updatedAt,
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {listMode === "trash" ? (
                            <button
                              aria-label={`Restore ${document.title}`}
                              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                              disabled={restoringDocumentId === document.id}
                              onClick={() => void restoreDocument(document)}
                              type="button"
                            >
                              <RotateCcw className="size-4" />
                              {restoringDocumentId === document.id
                                ? "Restoring..."
                                : "Restore"}
                            </button>
                          ) : (
                            <>
                              <button
                                aria-label={`Edit ${document.title}`}
                                className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                                onClick={() => openEditForm(document)}
                                type="button"
                              >
                                <Pencil className="size-4" />
                              </button>
                              <button
                                aria-label={`Delete ${document.title}`}
                                className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                                onClick={() => void deleteDocument(document)}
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
    </>
  );
}
