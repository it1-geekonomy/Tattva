"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, X } from "lucide-react";

export type ConfirmDialogOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type ConfirmInput = string | ConfirmDialogOptions;

type PendingConfirm = {
  options: Required<ConfirmDialogOptions>;
  resolve: (confirmed: boolean) => void;
};

type ConfirmContextValue = (input: ConfirmInput) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

function normalizeOptions(input: ConfirmInput): Required<ConfirmDialogOptions> {
  if (typeof input === "string") {
    const isTrash = input.toLowerCase().includes("trash");
    return {
      title: isTrash ? "Move to Trash" : "Confirm action",
      message: input,
      confirmLabel: isTrash ? "Move to Trash" : "Delete",
      cancelLabel: "Cancel",
    };
  }

  const isTrash = input.message.toLowerCase().includes("trash");
  return {
    title: input.title ?? (isTrash ? "Move to Trash" : "Confirm action"),
    message: input.message,
    confirmLabel: input.confirmLabel ?? (isTrash ? "Move to Trash" : "Delete"),
    cancelLabel: input.cancelLabel ?? "Cancel",
  };
}

export function ControlConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  const confirm = useCallback((input: ConfirmInput) => {
    return new Promise<boolean>((resolve) => {
      setPending((prev) => {
        if (prev) {
          prev.resolve(false);
        }
        return {
          options: normalizeOptions(input),
          resolve,
        };
      });
    });
  }, []);

  const handleClose = useCallback((confirmed: boolean) => {
    setPending((current) => {
      if (current) {
        current.resolve(confirmed);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!pending) return;

    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pending, handleClose]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending ? (
        <div
          aria-describedby={descriptionId}
          aria-labelledby={titleId}
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleClose(false);
            }
          }}
          role="alertdialog"
        >
          <div className="w-full max-w-md rounded-xl border border-[#e8e2e3] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f8eef1] text-[#ac2a4e]">
                <AlertTriangle aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  className="text-base font-semibold text-[#292526]"
                  id={titleId}
                >
                  {pending.options.title}
                </h2>
                <p
                  className="mt-1.5 whitespace-pre-line break-words text-sm leading-6 text-[#6f6668]"
                  id={descriptionId}
                >
                  {pending.options.message}
                </p>
              </div>
              <button
                aria-label="Close confirmation dialog"
                className="grid size-8 shrink-0 place-items-center rounded-md text-[#8b8285] transition hover:bg-[#f8f5f5] hover:text-[#292526]"
                onClick={() => handleClose(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                className="w-full rounded-md border border-[#e6dfe0] bg-white px-4 py-2.5 text-sm font-medium text-[#554d4f] transition hover:bg-[#faf8f8] sm:w-auto"
                onClick={() => handleClose(false)}
                ref={cancelButtonRef}
                type="button"
              >
                {pending.options.cancelLabel}
              </button>
              <button
                className="w-full rounded-md bg-[#ac2a4e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8f1f3e] sm:w-auto"
                onClick={() => handleClose(true)}
                type="button"
              >
                {pending.options.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmContextValue {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ControlConfirmProvider");
  }
  return ctx;
}
