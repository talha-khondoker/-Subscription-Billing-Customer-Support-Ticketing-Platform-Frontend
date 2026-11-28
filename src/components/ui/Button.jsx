import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-[#2563EB] text-white border border-transparent hover:bg-[#1D4ED8] shadow-xs disabled:bg-[#2563EB]/50",
  secondary:
    "bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-xs",
  outline:
    "bg-transparent text-[#2563EB] border border-[#2563EB]/30 hover:bg-[#2563EB]/5 hover:border-[#2563EB]",
  ghost:
    "bg-transparent text-[#64748B] border border-transparent hover:bg-[#F1F5F9] hover:text-[#0F172A]",
  danger:
    "bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C] shadow-xs",
  "danger-outline":
    "bg-white text-[#DC2626] border border-[#DC2626]/30 hover:bg-[#FEF2F2] hover:border-[#DC2626]",
  warning:
    "bg-[#D97706] text-white border border-transparent hover:bg-[#B45309] shadow-xs",
  "warning-outline":
    "bg-white text-[#D97706] border border-[#D97706]/35 hover:bg-[#FFFBEB] hover:border-[#D97706]",
  success:
    "bg-[#16A34A] text-white border border-transparent hover:bg-[#15803D] shadow-xs",
};

const SIZES = {
  xs: "min-h-7 px-2.5 py-1 text-xs gap-1 rounded-md",
  sm: "min-h-8 px-3 py-1.5 text-xs font-medium gap-1.5 rounded-lg",
  md: "min-h-9.5 px-4 py-2 text-sm font-medium gap-2 rounded-lg",
  lg: "min-h-11 px-5 py-2.5 text-sm font-semibold gap-2 rounded-lg",
};

export const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    className = "",
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
});

export default Button;
