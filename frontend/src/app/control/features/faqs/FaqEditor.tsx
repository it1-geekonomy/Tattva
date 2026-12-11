"use client";

import type { FormEventHandler } from "react";
import { Plus, X } from "lucide-react";
import type { SiteType } from "../../lib/collections";
import type {
  ContentStatus,
  Faq,
  FaqCreateItemForm,
  FaqForm,
} from "./faq-types";

type FaqEditorProps = {
  siteType: SiteType;
  editingFaq: Faq | null;
  form: FaqForm;
  createItems: FaqCreateItemForm[];
  isSaving: boolean;
  onChangeField: <K extends keyof FaqForm>(key: K, value: FaqForm[K]) => void;
  onChangeCreateItem: <K extends keyof FaqCreateItemForm>(
    index: number,
    key: K,
    value: FaqCreateItemForm[K],
  ) => void;
  onAddCreateItem: () => void;
  onRemoveCreateItem: (index: number) => void;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export function FaqEditor({
  siteType,
  editingFaq,
  form,
  createItems,
  isSaving,
  onChangeField,
  onChangeCreateItem,
  onAddCreateItem,
  onRemoveCreateItem,
  onClose,
  onSubmit,
}: FaqEditorProps) {
  return (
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
          onClick={onClose}
          type="button"
        >
          <X className="size-4" />
        </button>
      </div>

      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
        {editingFaq ? (
          <>
            <label className="text-sm font-medium text-[#383234] sm:col-span-2">
              Question
              <input
                className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                onChange={(event) =>
                  onChangeField("question", event.target.value)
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
                  onChangeField("answer", event.target.value)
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
                  onChangeField("displayOrder", event.target.value)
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
                onClick={onAddCreateItem}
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
                      onChangeCreateItem(index, "question", event.target.value)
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
                      onChangeCreateItem(index, "answer", event.target.value)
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
                      onChangeCreateItem(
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
                    onClick={() => onRemoveCreateItem(index)}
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
              onChangeField("status", event.target.value as ContentStatus)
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
            onClick={onClose}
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
  );
}
