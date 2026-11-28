import { forwardRef, useId } from "react";

export const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    required = false,
    leftIcon = null,
    rightElement = null,
    id: providedId,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${wrapperClassName}`}>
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
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-[#64748B] flex items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`w-full min-h-10 rounded-lg border bg-white text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#64748B] disabled:cursor-not-allowed ${
            leftIcon ? "pl-9" : "px-3"
          } ${rightElement ? "pr-10" : "pr-3"} ${
            error ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15" : "border-[#E2E8F0]"
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        )}
      </div>
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-[#DC2626]">
          {error}
        </span>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    required = false,
    id: providedId,
    className = "",
    wrapperClassName = "",
    rows = 3,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${wrapperClassName}`}>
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
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#64748B] ${
          error ? "border-[#DC2626]" : "border-[#E2E8F0]"
        } ${className}`}
        {...props}
      />
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-[#DC2626]">
          {error}
        </span>
      )}
    </div>
  );
});

export default Input;
