"use client";

import { useRef, useState, type KeyboardEvent, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import FormField, { FIELD_CONTROL_CLASS } from "@/shared/components/Form/FormField";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  placeholder: string;
  options: readonly string[];
}

/**
 * Dropdown with our own option list, so the highlighted option is burgundy in
 * every browser (the native list can't be styled). A hidden <select> keeps the
 * value, so the form submits and fires "change" exactly like a normal select.
 */
export default function SelectField({
  id,
  label,
  placeholder,
  options,
  required,
  ...selectProps
}: SelectFieldProps) {
  const listId = `${id}-list`;
  const selectRef = useRef<HTMLSelectElement>(null);
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const openList = () => {
    setActive(Math.max(options.indexOf(selected), 0));
    setOpen(true);
  };

  // Update the hidden select and fire "change" so the form's handlers still run.
  const choose = (option: string) => {
    const select = selectRef.current;
    if (select) {
      select.value = option;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setSelected(option);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!open) return openList();
      const step = key === "ArrowDown" ? 1 : -1;
      setActive((index) => Math.max(0, Math.min(index + step, options.length - 1)));
      return;
    }
    if (!open) return;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(options[active]);
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      setActive(key === "Home" ? 0 : options.length - 1);
    } else if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <FormField id={id} label={label} required={required}>
      <div className="relative w-full">
        <select
          ref={selectRef}
          name={id}
          required={required}
          defaultValue=""
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          {...selectProps}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <button
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          onKeyUp={(event) => event.key === " " && event.preventDefault()}
          onBlur={() => setOpen(false)}
          className={`${FIELD_CONTROL_CLASS} cursor-pointer pr-12 text-left 2xl:pr-14`}
        >
          <span className="block truncate">{selected || placeholder}</span>
        </button>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={`pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-[#494949] transition-transform ${open ? "rotate-180" : ""}`}
        />

        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          hidden={!open}
          className="absolute top-full left-0 z-20 mt-1 w-full border border-[#DEDAD1] bg-[#FFFFFF] py-1 shadow-lg"
        >
          {options.map((option, index) => (
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option === selected}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(option)}
              className={`cursor-pointer px-4 py-2.5 text-sm transition-colors sm:text-base xl:px-5 2xl:text-xl ${
                index === active
                  ? "bg-[#AC2A4E] text-[#FFFFFF]"
                  : option === selected
                    ? "bg-[#F5F2EF] text-[#494949]"
                    : "text-[#494949]"
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      </div>
    </FormField>
  );
}
