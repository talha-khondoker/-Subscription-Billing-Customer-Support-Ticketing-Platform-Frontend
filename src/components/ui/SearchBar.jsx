import { useId } from "react";
import { Search, X } from "lucide-react";

export function SearchBar({
  value = "",
  onChange,
  onClear,
  placeholder = "Search…",
  ariaLabel = "Search",
  shortcutHint,
  className = "",
  size = "md",
  ...props
}) {
  const id = useId();
  const heightCls = size === "sm" ? "min-h-8.5 text-xs" : "min-h-10 text-sm";

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <label htmlFor={id} className="visually-hidden">
        {ariaLabel}
      </label>
      <Search
        className="pointer-events-none absolute left-3 size-4 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        className={`w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-9 text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none ${heightCls}`}
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onChange?.(""))}
          aria-label="Clear search"
          className="absolute right-2.5 rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : (
        shortcutHint && (
          <kbd className="pointer-events-none absolute right-2.5 hidden sm:inline-flex items-center rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B]">
            {shortcutHint}
          </kbd>
        )
      )}
    </div>
  );
}

export default SearchBar;
