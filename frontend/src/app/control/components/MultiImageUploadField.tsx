"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

type MultiImageUploadFieldProps = {
  label: string;
  existingUrls: string[];
  files: File[];
  maxFiles?: number;
  accept?: string;
  className?: string;
  onExistingUrlsChange: (urls: string[]) => void;
  onFilesChange: (files: File[]) => void;
};

export function MultiImageUploadField({
  label,
  existingUrls,
  files,
  maxFiles = 12,
  accept = "image/avif,image/jpeg,image/png,image/webp",
  className = "",
  onExistingUrlsChange,
  onFilesChange,
}: MultiImageUploadFieldProps) {
  const [previews, setPreviews] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function handleSelectFiles(nextList: FileList | null) {
    if (!nextList || nextList.length === 0) return;
    const incoming = Array.from(nextList);
    const remainingSlots = Math.max(0, maxFiles - existingUrls.length - files.length);
    const merged =
      remainingSlots > 0 ? [...files, ...incoming.slice(0, remainingSlots)] : files;
    onFilesChange(merged);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div
      className={`space-y-3 rounded-md border border-[#ece6e6] bg-[#faf8f8] p-4 ${className}`}
    >
      <label className="block text-sm font-medium text-[#383234]">
        {label}
        <input
          accept={accept}
          className="mt-2 block w-full rounded-md border border-[#e7e1e2] bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-[#f8eef1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#921f40]"
          multiple
          onChange={(e) => handleSelectFiles(e.target.files)}
          ref={inputRef}
          type="file"
        />
      </label>

      {existingUrls.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium text-[#554d4f]">
            Uploaded images ({existingUrls.length})
          </p>
          <div className="flex flex-wrap gap-3">
            {existingUrls.map((url, idx) => (
              <div
                className="overflow-hidden rounded border border-[#e7e1e2] bg-white p-1.5"
                key={`${url}-${idx}`}
              >
                <img
                  alt={`${label} ${idx + 1}`}
                  className="h-24 w-32 rounded object-cover"
                  src={url}
                />
                <button
                  className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded bg-red-50 py-1 text-[11px] font-medium text-[#a45a5a] hover:bg-red-100"
                  onClick={() =>
                    onExistingUrlsChange(
                      existingUrls.filter((_, i) => i !== idx),
                    )
                  }
                  type="button"
                >
                  <Trash2 className="size-3" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {previews.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium text-[#554d4f]">
            Selected image preview ({previews.length})
          </p>
          <div className="flex flex-wrap gap-3">
            {previews.map((url, idx) => (
              <div
                className="overflow-hidden rounded border border-[#e7e1e2] bg-white p-1.5"
                key={`${url}-${idx}`}
              >
                <img
                  alt={`Selected ${idx + 1}`}
                  className="h-24 w-32 rounded object-cover"
                  src={url}
                />
                <button
                  className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded bg-red-50 py-1 text-[11px] font-medium text-[#a45a5a] hover:bg-red-100"
                  onClick={() =>
                    onFilesChange(files.filter((_, i) => i !== idx))
                  }
                  type="button"
                >
                  <Trash2 className="size-3" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
