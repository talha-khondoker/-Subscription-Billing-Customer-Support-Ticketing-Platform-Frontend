import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const TONE_ICON = {
  primary: "bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE]",
  success: "bg-[#F0FDF4] text-[#16A34A] border-[#DCFCE7]",
  warning: "bg-[#FFFBEB] text-[#D97706] border-[#FEF3C7]",
  danger: "bg-[#FEF2F2] text-[#DC2626] border-[#FEE2E2]",
  neutral: "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]",
};

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendDirection = "up",
  icon,
  tone = "primary",
  to,
  className = "",
}) {
  const trendPositive = trendDirection === "up";
  const content = (
    <div
      className={`card-surface bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs transition-all duration-150 h-full flex flex-col justify-between gap-3 ${
        to ? "hover:border-[#CBD5E1] hover:shadow-sm" : ""
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium text-[#64748B] uppercase tracking-wider leading-snug">
            {title}
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums break-words">
            {value}
          </div>
        </div>
        {icon && (
          <div
            className={`size-10 shrink-0 rounded-lg border flex items-center justify-center ${
              TONE_ICON[tone] || TONE_ICON.primary
            }`}
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <span
              className={`inline-flex items-center gap-0.5 font-medium ${
                trendPositive ? "text-[#16A34A]" : "text-[#DC2626]"
              }`}
            >
              {trendPositive ? (
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="size-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{trend}</span>
            </span>
          ) : (
            <span />
          )}
          {subtitle && <span className="text-[#64748B] truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-[#2563EB]">
        {content}
      </Link>
    );
  }
  return content;
}

export default StatCard;
