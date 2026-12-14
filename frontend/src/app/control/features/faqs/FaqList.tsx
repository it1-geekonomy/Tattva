"use client";

import { CircleHelp, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { Faq, ListMode } from "./faq-types";

type FaqListProps = {
  faqs: Faq[];
  listMode: ListMode;
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  errorMessage: string;
  restoringId: string | null;
  onEdit: (faq: Faq) => void;
  onDelete: (faq: Faq) => void;
  onRestore: (faq: Faq) => void;
  onPageChange: (page: number) => void;
};

export function FaqList({
  faqs,
  listMode,
  total,
  page,
  totalPages,
  isLoading,
  errorMessage,
  restoringId,
  onEdit,
  onDelete,
  onRestore,
  onPageChange,
}: FaqListProps) {
  return (
    <section className="mt-6 overflow-hidden rounded-lg border border-[#ece6e6] bg-white">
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
        <div className="overflow-x-auto">
          <table
            aria-label={`${listMode === "trash" ? "Deleted " : ""}FAQs`}
            className="w-full table-fixed text-left"
          >
            <thead className="bg-[#f8eef1] text-xs font-semibold uppercase tracking-wide text-[#921f40]">
              <tr>
                <th className="w-[43%] px-4 py-3 sm:w-[26%]" scope="col">
                  Question
                </th>
                <th
                  className="hidden px-4 py-3 sm:table-cell sm:w-[32%]"
                  scope="col"
                >
                  Answer
                </th>
                <th className="w-[25%] px-2 py-3 sm:w-[14%]" scope="col">
                  Status
                </th>
                <th
                  className="hidden px-3 py-3 sm:table-cell sm:w-[10%]"
                  scope="col"
                >
                  Order
                </th>
                <th
                  className="w-[32%] px-2 py-3 text-right sm:w-[18%]"
                  scope="col"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebeb] text-sm">
              {faqs.map((faq) => (
                <tr className="align-top" key={faq.id}>
                  <th
                    className="break-words px-4 py-4 text-left font-semibold text-[#332e30]"
                    scope="row"
                  >
                    {faq.question}
                  </th>
                  <td className="hidden px-4 py-4 sm:table-cell">
                    <p className="line-clamp-2 whitespace-pre-wrap break-words text-[#716a6c]">
                      {faq.answer}
                    </p>
                  </td>
                  <td className="px-2 py-4">
                    <span className="inline-flex rounded-full bg-[#f8eef1] px-1 py-1 text-[10px] font-medium capitalize text-[#921f40] sm:px-2 sm:text-xs">
                      {faq.status}
                    </span>
                  </td>
                  <td className="hidden px-3 py-4 text-[#716a6c] sm:table-cell">
                    {faq.displayOrder}
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {listMode === "trash" ? (
                        <button
                          aria-label={`Restore FAQ: ${faq.question}`}
                          className="grid size-8 place-items-center rounded-md text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50 sm:size-9"
                          disabled={restoringId === faq.id}
                          onClick={() => onRestore(faq)}
                          title="Restore"
                          type="button"
                        >
                          <RotateCcw className="size-4" />
                        </button>
                      ) : (
                        <>
                          <button
                            aria-label={`Edit FAQ: ${faq.question}`}
                            className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40] sm:size-9"
                            onClick={() => onEdit(faq)}
                            title="Edit"
                            type="button"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            aria-label={`Move FAQ to Trash: ${faq.question}`}
                            className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50 sm:size-9"
                            onClick={() => onDelete(faq)}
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
              onClick={() => onPageChange(Math.max(1, page - 1))}
              type="button"
            >
              Previous
            </button>
            <button
              className="min-h-10 rounded-md border border-[#e6dfe0] px-3 text-sm text-[#554d4f] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={page >= totalPages || isLoading}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
