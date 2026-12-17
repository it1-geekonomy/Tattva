"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

type ImageUploadFieldProps = {
  label: string;
  file: File | null;
  existingUrl?: string | null;
  isRemoved?: boolean;
  required?: boolean;
  allowRemoveExisting?: boolean;
  accept?: string;
  className?: string;
  onFileChange: (file: File | null) => void;
  onRemoveExistingChange?: (removed: boolean) => void;
};

export function ImageUploadField({
  label,
  file,
  existingUrl = null,
  isRemoved = false,
  required = false,
  allowRemoveExisting = true,
  accept = "image/avif,image/jpeg,image/png,image/webp",
  className = "",
  onFileChange,
  onRemoveExistingChange,
}: ImageUploadFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  const activeExistingUrl = !isRemoved ? existingUrl : null;
  const displayedImage = previewUrl ?? activeExistingUrl;
  const canRemoveDisplayed =
    Boolean(previewUrl) || (allowRemoveExisting && Boolean(activeExistingUrl));

  function handleRemove() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (previewUrl) {
      onFileChange(null);
      return;
    }
    if (allowRemoveExisting && activeExistingUrl) {
      onRemoveExistingChange?.(true);
    }
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-[#383234]">
        {label}
        <input
          accept={accept}
          className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
          onChange={(event) => {
            const nextFile = event.target.files?.[0] ?? null;
            onFileChange(nextFile);
            if (nextFile) {
              onRemoveExistingChange?.(false);
            }
          }}
          ref={fileInputRef}
          required={required && !activeExistingUrl}
          type="file"
        />
      </label>

      {displayedImage ? (
        <div className="mt-3 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#554d4f]">
              {previewUrl ? "Selected image preview" : "Uploaded image"}
            </span>
            {canRemoveDisplayed ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-[#a45a5a] hover:bg-red-50"
                onClick={handleRemove}
                type="button"
              >
                <Trash2 className="size-3.5" />
                {previewUrl ? "Clear selection" : "Remove image"}
              </button>
            ) : null}
          </div>
          <img
            alt={`${label} preview`}
            className="mt-2 max-h-36 w-auto max-w-full rounded-md border border-[#e7e1e2] bg-white object-contain"
            src={displayedImage}
          />
        </div>
      ) : null}
    </div>
  );
}
