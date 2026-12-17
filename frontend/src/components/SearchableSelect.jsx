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
  dropdownClassName = "",
  showSearchIcon = true,
  searchable = true,
  filterOptions = true,
  loading = false,
  emptyText = "No matching options",
  onQueryChange,
  variant = "default",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listboxRef = useRef(null);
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
  const filteredOptions =
    searchable && filterOptions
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
        onQueryChange?.("");
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open, onQueryChange]);

  function openMenu() {
    if (disabled) return;
    setQuery("");
    onQueryChange?.("");
    const selectedIdx = normalizedOptions.findIndex(
      (option) => option.value === currentValue,
    );
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : -1);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    setQuery("");
    onQueryChange?.("");
    setActiveIndex(-1);
  }

  function selectOption(option) {
    onChange(option.value);
    closeMenu();
  }

  function scrollOptionIntoView(index) {
    const optionEl = listboxRef.current?.children?.[index];
    if (optionEl && typeof optionEl.scrollIntoView === "function") {
      optionEl.scrollIntoView({ block: "nearest" });
    }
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
        const nextIndex =
          activeIndex < 0 ? 0 : (activeIndex + 1) % filteredOptions.length;
        setActiveIndex(nextIndex);
        scrollOptionIntoView(nextIndex);
      }
      return;
    }

    if (event.key === "ArrowUp" && open && filteredOptions.length) {
      event.preventDefault();
      const nextIndex =
        activeIndex < 0
          ? filteredOptions.length - 1
          : (activeIndex - 1 + filteredOptions.length) % filteredOptions.length;
      setActiveIndex(nextIndex);
      scrollOptionIntoView(nextIndex);
      return;
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) selectOption(option);
    }
  }

  const hasSearchIcon = searchable && showSearchIcon;
  const displayValue =
    selectedOption?.label || (currentValue ? currentValue : "");
  const inputStyles =
    variant === "inline"
      ? "h-10 w-full rounded-none border-0 bg-transparent text-sm text-[#61515A] outline-none focus:border-0 focus:bg-transparent focus:ring-0"
      : variant === "compact"
        ? "h-10 w-full rounded-lg border border-[#EED5DF] bg-[#FFFAFC] text-[14px] font-normal text-[#493640] outline-none transition placeholder:text-[#B3A3AA] focus:border-[#D4145A] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        : "h-11 w-full rounded-xl border border-[#E9D9E1] bg-[#FFFCFD] text-[14px] text-[#493640] outline-none transition placeholder:text-[#B29FA8] focus:border-[#D4145A] focus:bg-white focus:ring-3 focus:ring-[#D4145A]/10 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div
      ref={containerRef}
      className={cx("relative min-w-0", containerClassName)}
    >
      {name && <input type="hidden" name={name} value={currentValue} />}
      {hasSearchIcon && (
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
        aria-autocomplete={searchable ? "list" : "none"}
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
        value={open && searchable ? query : displayValue}
        placeholder={open && searchable ? searchPlaceholder : placeholder}
        style={{
          paddingLeft: hasSearchIcon
            ? "2.25rem"
            : variant === "inline"
              ? "0"
              : "0.75rem",
          paddingRight: variant === "inline" ? "1.75rem" : "2.5rem",
        }}
        className={cx(
          inputStyles,
          "searchable-select-input",
          hasSearchIcon ? "pl-9 pr-10" : "px-3 pr-10",
          !searchable && "cursor-pointer select-none caret-transparent",
          className,
        )}
        onMouseDown={(event) => {
          if (!searchable && open) {
            event.preventDefault();
            closeMenu();
          }
        }}
        onFocus={() => {
          if (!open) openMenu();
        }}
        onChange={(event) => {
          if (!searchable) return;
          const nextQuery = event.target.value;
          setQuery(nextQuery);
          onQueryChange?.(nextQuery);
          setActiveIndex(0);
          if (!open) setOpen(true);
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
        className={cx(
          "absolute top-1/2 z-[1] -translate-y-1/2 rounded-md p-1 text-[#D4145A] transition hover:bg-[#FFF0F5] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4145A] disabled:cursor-not-allowed",
          variant === "inline" ? "right-0" : "right-2",
        )}
      >
        <ChevronDown
          size={16}
          className={cx("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ? `${ariaLabel} options` : "Options"}
          onMouseLeave={() => {
            const selectedIdx = filteredOptions.findIndex(
              (option) => option.value === currentValue,
            );
            setActiveIndex(selectedIdx >= 0 ? selectedIdx : -1);
          }}
          className={cx(
            "he-select-dropdown absolute left-0 right-0 top-[calc(100%+5px)] z-50 max-h-60 overflow-y-auto overscroll-contain touch-pan-y rounded-xl border border-[#EED7E0] bg-white p-1.5 shadow-[0_14px_32px_rgba(69,27,42,0.18)]",
            dropdownClassName,
          )}
        >
          {loading && filteredOptions.length === 0 ? (
            <p className="px-3 py-3 text-[13px] text-[#927E88]">
              Searching cities...
            </p>
          ) : filteredOptions.length ? (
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
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseMove={() => {
                    if (activeIndex !== index) setActiveIndex(index);
                  }}
                  onClick={() => selectOption(option)}
                  className={cx(
                    "press-off flex min-h-9 w-full items-center rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                    isActive
                      ? "bg-gradient-to-r from-[#D4145A] to-[#FF7628] font-semibold text-white"
                      : isSelected
                        ? "font-semibold text-[#D4145A]"
                        : "text-[#604B56]",
                  )}
                >
                  {option.label}
                </button>
              );
            })
          ) : (
            <p className="px-3 py-3 text-[13px] text-[#927E88]">
              {emptyText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
