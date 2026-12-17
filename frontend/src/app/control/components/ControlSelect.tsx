"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

export type ControlSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export const CONTENT_STATUS_OPTIONS: ControlSelectOption[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export const STATUS_FILTER_OPTIONS: ControlSelectOption[] = [
  { value: "", label: "All statuses" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

type ControlSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: ControlSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
  id?: string;
  required?: boolean;
};

export function ControlSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  ariaLabel,
  className = "",
  buttonClassName = "",
  disabled = false,
  id,
  required = false,
}: ControlSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption;

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen]);

  function openMenu() {
    if (disabled) return;
    const currentIndex = options.findIndex(
      (opt) => opt.value === value && !opt.disabled,
    );
    const firstEnabled = options.findIndex((opt) => !opt.disabled);
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : firstEnabled);
    setIsOpen(true);
  }

  function selectOption(option: ControlSelectOption) {
    if (option.disabled) return;
    onChange(option.value);
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function moveHighlight(step: 1 | -1) {
    if (options.length === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < options.length; i += 1) {
      next = (next + step + options.length) % options.length;
      if (!options[next]?.disabled) {
        setHighlightedIndex(next);
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        moveHighlight(1);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        moveHighlight(-1);
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      if (isOpen) {
        event.preventDefault();
        const option = options[highlightedIndex];
        if (option) selectOption(option);
      }
    }
  }

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {required ? (
        <input
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0 w-full opacity-0"
          onChange={() => {}}
          required
          tabIndex={-1}
          value={value}
        />
      ) : null}
      <button
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={`flex w-full items-center justify-between gap-2 rounded-md border bg-white px-3 text-left text-sm transition focus:outline-none disabled:cursor-not-allowed disabled:bg-[#faf8f8] disabled:opacity-60 ${
          isOpen
            ? "border-[#ac2a4e] ring-2 ring-[#ac2a4e]/15"
            : "border-[#e7e1e2] hover:border-[#d4c9cb] focus:border-[#ac2a4e] focus:ring-2 focus:ring-[#ac2a4e]/15"
        } ${buttonClassName || "h-11"}`}
        disabled={disabled}
        id={id}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        ref={buttonRef}
        type="button"
      >
        <span
          className={`truncate ${isPlaceholder ? "text-[#8b8285]" : "font-normal text-[#383234]"}`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-[#8b8285] transition-transform duration-150 ${
            isOpen ? "rotate-180 text-[#ac2a4e]" : ""
          }`}
        />
      </button>

      {isOpen ? (
        <ul
          aria-label={ariaLabel}
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 min-w-[10rem] overflow-y-auto rounded-lg border border-[#e7e1e2] bg-white py-1 shadow-lg ring-1 ring-black/5"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                aria-disabled={option.disabled || undefined}
                aria-selected={isSelected}
                className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm transition-colors ${
                  option.disabled
                    ? "cursor-not-allowed text-[#b8aeb0]"
                    : isSelected
                      ? "bg-[#f8eef1] font-medium text-[#921f40]"
                      : isHighlighted
                        ? "bg-[#faf6f7] text-[#383234]"
                        : "text-[#554d4f] hover:bg-[#faf6f7] hover:text-[#383234]"
                }`}
                key={`${option.value}-${index}`}
                onClick={() => selectOption(option)}
                onMouseEnter={() => setHighlightedIndex(index)}
                role="option"
              >
                <span className="truncate">{option.label}</span>
                {isSelected ? (
                  <Check
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#921f40]"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
