import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Inbox, Loader2 } from "lucide-react";
import { formatDuration, formatMoney } from "../../utils/format";

export function Money({ value, className = "" }) {
  return <span className={`tabular-nums ${className}`}>{formatMoney(value)}</span>;
}

export function Card({ title, subtitle, actions, children, className = "", bodyClassName = "" }) {
  return (
    <section
      className={`card-surface rounded-xl border border-[#E2E8F0] bg-white shadow-xs min-w-0 ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-[#0F172A] truncate">{title}</h2>}
            {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, children, className = "" }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 ${className}`}>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] truncate">{title}</h1>
        {subtitle && <p className="text-sm text-[#64748B] mt-1">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-16 text-sm text-[#64748B]">
      <Loader2 className="size-6 animate-spin text-[#2563EB]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBox({ error }) {
  if (!error) return null;
  const msg = error?.response?.data?.detail || error.message || "Request failed";
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
    >
      <AlertCircle className="size-4 shrink-0 mt-0.5 text-[#DC2626]" aria-hidden="true" />
      <span>{typeof msg === "string" ? msg : "Request failed"}</span>
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", text, action, icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="size-11 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center text-[#64748B] mb-3">
        {icon || <Inbox className="size-5" aria-hidden="true" />}
      </div>
      <p className="text-sm font-medium text-[#0F172A]">{title}</p>
      {text && <p className="text-xs text-[#64748B] mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Tabs({ tabs = [], active, onChange, className = "" }) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 gap-1 ${className}`}
    >
      {tabs.map((t) => {
        const isActive = t.value === active;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.value)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
              isActive
                ? "bg-white text-[#0F172A] shadow-xs border border-[#E2E8F0]"
                : "text-[#64748B] hover:text-[#0F172A] border border-transparent"
            }`}
          >
            {t.icon && <span aria-hidden="true">{t.icon}</span>}
            <span>{t.label}</span>
            {t.count !== undefined && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  isActive ? "bg-[#EFF6FF] text-[#2563EB]" : "bg-[#E2E8F0]/70 text-[#64748B]"
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Field({ label, hint, error, children, className = "" }) {
  return (
    <div className={`flex flex-col gap-1.5 w-full mb-3.5 ${className}`}>
      {label && <span className="text-sm font-medium text-[#0F172A]">{label}</span>}
      {hint && <span className="text-xs text-[#64748B]">{hint}</span>}
      {children}
      {error && <span className="text-xs text-[#DC2626]">{error}</span>}
    </div>
  );
}

export function SlaTimer({ label, seconds, breached, doneAt }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    setElapsed(0);
    if (doneAt || seconds === null || seconds === undefined) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [seconds, doneAt]);

  const liveSeconds = seconds !== null && seconds !== undefined ? seconds - elapsed : null;
  let cls = "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  let Icon = Clock;
  let text = "—";

  if (doneAt) {
    cls = "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]";
    Icon = CheckCircle2;
    text = "Met";
  } else if (breached || (liveSeconds !== null && liveSeconds < 0)) {
    cls = "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]";
    Icon = AlertCircle;
    text = formatDuration(liveSeconds ?? -1);
  } else if (liveSeconds !== null) {
    cls =
      liveSeconds < 3600
        ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
        : "bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]";
    text = formatDuration(liveSeconds);
  }

  return (
    <div className="inline-flex items-center gap-2 text-xs">
      {label && <span className="text-[#64748B]">{label}</span>}
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium whitespace-nowrap tabular-nums ${cls}`}
      >
        <Icon className="size-3 shrink-0" aria-hidden="true" />
        <span>{text}</span>
      </span>
    </div>
  );
}
