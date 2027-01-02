import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function SearchableSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  searchPlaceholder = "Type to search...",
  ariaLabel,
  name,
  required = false,
  disabled = false,
  className = "",
  containerClassName = "",
  showSearchIcon = true,
  variant = "default",
  onQueryChange,
  filterOptions = true,
  loading = false,
  emptyText = "No matching options",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const id = useId();
  const listboxId = `${id}-options`;
  const currentValue = value == null ? "" : String(value);
  const normalizedOptions = options.map((option) =>
    typeof option === "string"
      ? { value: option, label: option }
      : {
          value: String(option.value ?? ""),
          label: option.label ?? String(option.value ?? ""),
        },
  );
  const selectedOption = normalizedOptions.find(
    (option) => option.value === currentValue,
  );
  const filteredOptions = filterOptions
    ? normalizedOptions.filter((option) =>
        option.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : normalizedOptions;

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    function closeOnOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setQuery("");
        setActiveIndex(0);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  function openMenu() {
    if (disabled) return;
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }

  function selectOption(option) {
    onChange(option.value);
    closeMenu();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else if (filteredOptions.length) {
        setActiveIndex((index) => (index + 1) % filteredOptions.length);
      }
      return;
    }

    if (event.key === "ArrowUp" && open && filteredOptions.length) {
      event.preventDefault();
      setActiveIndex(
        (index) =>
          (index - 1 + filteredOptions.length) % filteredOptions.length,
      );
      return;
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) selectOption(option);
    }
  }

  const displayValue =
    selectedOption?.label || (currentValue ? currentValue : "");
  const inputStyles =
    variant === "inline"
      ? "h-10 w-full rounded-none border-0 bg-transparent text-sm text-[#61515A] outline-none focus:border-0 focus:bg-transparent focus:ring-0"
      : "h-11 w-full rounded-xl border border-[#E9D9E1] bg-[#FFFCFD] text-[14px] text-[#493640] outline-none transition placeholder:text-[#B29FA8] focus:border-[#D4145A] focus:bg-white focus:ring-3 focus:ring-[#D4145A]/10 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div
      ref={containerRef}
      className={cx("relative min-w-0", containerClassName)}
    >
      {name && <input type="hidden" name={name} value={currentValue} />}
      {showSearchIcon && (
        <Search
          size={15}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-[#A48D99]"
        />
      )}
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open && filteredOptions[activeIndex]
            ? `${listboxId}-${activeIndex}`
            : undefined
        }
        aria-required={required}
        autoComplete="off"
        disabled={disabled}
        required={required}
        value={open ? query : displayValue}
        placeholder={open ? searchPlaceholder : placeholder}
        style={{
          paddingLeft: showSearchIcon ? "2.25rem" : "0.875rem",
          paddingRight: "2.5rem",
        }}
        className={cx(
          inputStyles,
          "searchable-select-input",
          showSearchIcon ? "pl-9 pr-10" : "px-3.5 pr-10",
          className,
        )}
        onFocus={() => {
          if (!open) openMenu();
        }}
        onChange={(event) => {
          const nextQuery = event.target.value;

          setQuery(nextQuery);
          setActiveIndex(0);

          if (!open) setOpen(true);

          onQueryChange?.(nextQuery);
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Toggle ${ariaLabel || placeholder} options`}
        aria-expanded={open}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => (open ? closeMenu() : openMenu())}
        className="absolute right-2 top-1/2 z-[1] -translate-y-1/2 rounded-md p-1 text-[#D4145A] transition hover:bg-[#FFF0F5] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4145A] disabled:cursor-not-allowed"
      >
        <ChevronDown
          size={16}
          className={cx("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ? `${ariaLabel} options` : "Options"}
          className="hide-scrollbar absolute left-0 right-0 top-[calc(100%+5px)] z-50 max-h-60 overflow-y-auto overflow-hidden rounded-xl border border-[#EED7E0] bg-white py-1 shadow-[0_14px_32px_rgba(69,27,42,0.18)]"
        >
          {filteredOptions.length ? (
            filteredOptions.map((option, index) => {
              const isSelected = option.value === currentValue;
              const isActive = index === activeIndex;
              return (
                <button
                  key={`${option.value}-${option.label}`}
                  id={`${listboxId}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                  className={cx(
                    "flex min-h-9 w-full items-center rounded-none px-3.5 py-2 text-left text-[13px] transition-colors",
                    isSelected || isActive
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] font-semibold text-white"
                      : "text-[#604B56] hover:bg-gradient-to-r hover:from-[#D4145A] hover:to-[#FF7628] hover:text-white",
                  )}
                >
                  {option.label}
                </button>
              );
            })
          ) : (
            <p className="px-3 py-3 text-[13px] text-[#927E88]">
              {loading ? "Searching cities..." : emptyText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
