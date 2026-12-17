"use client";

import { useState, type FormEvent } from "react";
import { Layers, Pencil, Plus, Trash2, X } from "lucide-react";
import { useConfirm } from "../../components/ControlConfirmDialog";
import { ImageUploadField } from "../../components/ImageUploadField";
import { RichTextEditor } from "../../components/RichTextEditor";
import { adminApi, isRecord } from "../../lib/admin-api";

export type BlogBlockItem = {
  id: string;
  heading: string;
  shortDescription: string;
  content: string;
  imageUrl: string | null;
  imageCaption: string;
  displayOrder: number;
};

type BlockForm = {
  heading: string;
  shortDescription: string;
  content: string;
  imageCaption: string;
  displayOrder: string;
};

const emptyBlockForm: BlockForm = {
  heading: "",
  shortDescription: "",
  content: "",
  imageCaption: "",
  displayOrder: "1",
};

export function mapBlogBlock(entry: Record<string, unknown>): BlogBlockItem {
  return {
    id: typeof entry.id === "string" ? entry.id : "",
    heading: typeof entry.heading === "string" ? entry.heading : "",
    shortDescription:
      typeof entry.shortDescription === "string" ? entry.shortDescription : "",
    content: typeof entry.content === "string" ? entry.content : "",
    imageUrl: typeof entry.imageUrl === "string" ? entry.imageUrl : null,
    imageCaption:
      typeof entry.imageCaption === "string" ? entry.imageCaption : "",
    displayOrder:
      typeof entry.displayOrder === "number" ? entry.displayOrder : 1,
  };
}

export function BlogBlocksSection({
  blogId,
  blocks,
  onBlocksChange,
}: {
  blogId: string;
  blocks: BlogBlockItem[];
  onBlocksChange: (nextBlocks: BlogBlockItem[]) => void;
}) {
  const [isBlockFormOpen, setIsBlockFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<BlogBlockItem | null>(null);
  const [form, setForm] = useState<BlockForm>(emptyBlockForm);
  const [blockImage, setBlockImage] = useState<File | null>(null);
  const [removeBlockImage, setRemoveBlockImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const confirm = useConfirm();
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function openAddBlock() {
    setEditingBlock(null);
    setForm({
      ...emptyBlockForm,
      displayOrder: String(blocks.length + 1),
    });
    setBlockImage(null);
    setRemoveBlockImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setIsBlockFormOpen(true);
  }

  function openEditBlock(block: BlogBlockItem) {
    setEditingBlock(block);
    setForm({
      heading: block.heading,
      shortDescription: block.shortDescription,
      content: block.content,
      imageCaption: block.imageCaption,
      displayOrder: String(block.displayOrder),
    });
    setBlockImage(null);
    setRemoveBlockImage(false);
    setErrorMessage("");
    setSuccessMessage("");
    setIsBlockFormOpen(true);
  }

  function closeBlockForm() {
    setIsBlockFormOpen(false);
    setEditingBlock(null);
    setBlockImage(null);
    setRemoveBlockImage(false);
  }

  async function refreshBlocks() {
    const res = await adminApi(`/blogs/${encodeURIComponent(blogId)}`);
    if (isRecord(res) && isRecord(res.data)) {
      const rawBlocks = Array.isArray(res.data.contentBlocks)
        ? res.data.contentBlocks
        : Array.isArray(res.data.blocks)
          ? res.data.blocks
          : null;
      if (rawBlocks) {
        const next = rawBlocks
          .filter(isRecord)
          .map(mapBlogBlock)
          .sort((a, b) => a.displayOrder - b.displayOrder);
        onBlocksChange(next);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const plainTextContent = form.content
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .trim();
    if (!plainTextContent) {
      setErrorMessage("Block content cannot be empty.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const body = new FormData();
    body.set("heading", form.heading.trim());
    if (form.shortDescription.trim()) {
      body.set("shortDescription", form.shortDescription.trim());
    }
    body.set("content", form.content.trim());
    if (form.imageCaption.trim()) {
      body.set("imageCaption", form.imageCaption.trim());
    }
    body.set("displayOrder", String(Number(form.displayOrder) || 1));
    if (blockImage) {
      body.set("image", blockImage);
    }

    try {
      if (editingBlock) {
        await adminApi(
          `/blogs/${encodeURIComponent(blogId)}/blocks/${encodeURIComponent(editingBlock.id)}`,
          { method: "PATCH", body },
        );
        setSuccessMessage("Content block updated.");
      } else {
        await adminApi(`/blogs/${encodeURIComponent(blogId)}/blocks`, {
          method: "POST",
          body,
        });
        setSuccessMessage("Content block added.");
      }
      closeBlockForm();
      await refreshBlocks();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save content block.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(block: BlogBlockItem) {
    if (
      !(await confirm({
        title: "Delete content block",
        message: `Delete content block "${block.heading}"?`,
        confirmLabel: "Delete",
      }))
    ) {
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(
        `/blogs/${encodeURIComponent(blogId)}/blocks/${encodeURIComponent(block.id)}`,
        { method: "DELETE" },
      );
      setSuccessMessage("Content block deleted.");
      await refreshBlocks();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not delete content block.",
      );
    }
  }

  return (
    <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ebeb] pb-4">
        <div className="flex items-center gap-2.5">
          <Layers className="size-5 text-[#921f40]" />
          <div>
            <h3 className="text-base font-semibold text-[#292526]">
              Content blocks ({blocks.length})
            </h3>
            <p className="text-xs text-[#777173]">
              Add structured sections, body text, and images to this article.
            </p>
          </div>
        </div>
        {!isBlockFormOpen ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-md bg-[#ac2a4e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8f1f3e]"
            onClick={openAddBlock}
            type="button"
          >
            <Plus className="size-3.5" />
            Add block
          </button>
        ) : null}
      </div>

      {errorMessage ? (
        <p
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {successMessage ? (
        <p
          className="mt-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          {successMessage}
        </p>
      ) : null}

      {isBlockFormOpen ? (
        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between sm:col-span-2">
            <h4 className="text-sm font-semibold text-[#292526]">
              {editingBlock ? "Edit content block" : "New content block"}
            </h4>
            <button
              aria-label="Close block form"
              className="grid size-8 place-items-center rounded-md text-[#8b8285] hover:bg-[#f8f5f5]"
              onClick={closeBlockForm}
              type="button"
            >
              <X className="size-4" />
            </button>
          </div>

          <label className="text-sm font-medium text-[#383234]">
            Heading
            <input
              className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
              maxLength={255}
              onChange={(e) =>
                setForm((c) => ({ ...c, heading: e.target.value }))
              }
              required
              value={form.heading}
            />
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
            <p className="mb-2 text-sm font-medium text-[#383234]">Content</p>
            <RichTextEditor
              ariaLabel="Block content"
              compact
              content={form.content}
              onChange={(html) => setForm((c) => ({ ...c, content: html }))}
            />
          </div>
          <ImageUploadField
            existingUrl={editingBlock?.imageUrl ?? null}
            file={blockImage}
            isRemoved={removeBlockImage}
            label="Block image (optional)"
            onFileChange={setBlockImage}
            onRemoveExistingChange={setRemoveBlockImage}
          />
          <label className="text-sm font-medium text-[#383234]">
            Image caption (requires image)
            <input
              className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
              onChange={(e) =>
                setForm((c) => ({ ...c, imageCaption: e.target.value }))
              }
              value={form.imageCaption}
            />
          </label>
          <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
            <button
              className="w-full rounded-md border border-[#e6dfe0] px-4 py-2 text-sm font-medium sm:w-auto"
              onClick={closeBlockForm}
              type="button"
            >
              Cancel
            </button>
            <button
              className="w-full rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8f1f3e] disabled:opacity-60 sm:w-auto"
              disabled={isSaving}
              type="submit"
            >
              {isSaving
                ? "Saving..."
                : editingBlock
                  ? "Save block"
                  : "Add block"}
            </button>
          </div>
        </form>
      ) : blocks.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#8b8285]">
          No content blocks added yet.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-[#f0ebeb]">
          {blocks.map((block) => (
            <div
              className="flex items-start justify-between gap-4 py-3.5"
              key={block.id}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#332e30]">
                  <span className="mr-2 text-xs text-[#921f40]">
                    #{block.displayOrder}
                  </span>
                  {block.heading}
                </p>
                {block.shortDescription ? (
                  <p className="mt-1 text-xs text-[#716a6c]">
                    {block.shortDescription}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  aria-label={`Edit block ${block.heading}`}
                  className="grid size-8 place-items-center rounded-md text-[#746b6d] hover:bg-[#f8eef1] hover:text-[#921f40]"
                  onClick={() => openEditBlock(block)}
                  title="Edit block"
                  type="button"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  aria-label={`Delete block ${block.heading}`}
                  className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                  onClick={() => void handleDelete(block)}
                  title="Delete block"
                  type="button"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
