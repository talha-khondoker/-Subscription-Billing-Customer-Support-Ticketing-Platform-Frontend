import { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";

export const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    required = false,
    options = [],
    placeholder,
    id: providedId,
    size = "md",
    className = "",
    wrapperClassName = "",
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const sizeCls = size === "sm" ? "min-h-8.5 py-1.5 pl-3 pr-8 text-xs" : "min-h-10 py-2 pl-3 pr-9 text-sm";

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[#0F172A] flex items-center gap-1">
          <span>{label}</span>
          {required && (
            <span className="text-[#DC2626]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && !error && (
        <span id={hintId} className="text-xs text-[#64748B]">
          {hint}
        </span>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`w-full appearance-none rounded-lg border bg-white text-[#0F172A] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#64748B] disabled:cursor-not-allowed cursor-pointer ${sizeCls} ${
            error ? "border-[#DC2626]" : "border-[#E2E8F0]"
          } ${className}`}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.length > 0
            ? options.map((opt) =>
                typeof opt === "string" ? (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ) : (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                )
              )
            : children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-[#64748B]"
          aria-hidden="true"
        />
      </div>
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-[#DC2626]">
          {error}
        </span>
      )}
    </div>
  );
});

export default Select;
