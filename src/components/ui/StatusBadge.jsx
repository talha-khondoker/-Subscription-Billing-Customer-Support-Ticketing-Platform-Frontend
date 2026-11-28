import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  PauseCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { humanize } from "../../utils/format";

const STYLES = {
  // Positive / Success (#16A34A)
  active: { cls: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]", Icon: CheckCircle2 },
  paid: { cls: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]", Icon: CheckCircle2 },
  succeeded: { cls: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]", Icon: CheckCircle2 },
  resolved: { cls: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]", Icon: CheckCircle2 },

  // Primary / Active Work (#2563EB)
  in_progress: { cls: "bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]", Icon: Sparkles },
  open: { cls: "bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]", Icon: Clock },
  medium: { cls: "bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]", Icon: Clock },
  org_admin: { cls: "bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]", Icon: ShieldAlert },

  // Warning (#D97706)
  paused: { cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]", Icon: PauseCircle },
  pending: { cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]", Icon: Clock },
  waiting_customer: { cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]", Icon: Clock },
  high: { cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]", Icon: AlertTriangle },
  refunded: { cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]", Icon: RotateCcw },

  // Danger (#DC2626)
  past_due: { cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]", Icon: AlertCircle },
  failed: { cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]", Icon: AlertCircle },
  escalated: { cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]", Icon: AlertTriangle },
  urgent: { cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]", Icon: AlertCircle },
  disabled: { cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]", Icon: Ban },

  // Neutral (#64748B)
  cancelled: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Ban },
  closed: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Ban },
  void: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Ban },
  low: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Clock },
  agent: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Sparkles },
  customer: { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: CheckCircle2 },
  super_admin: { cls: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]", Icon: ShieldAlert },
};

export function StatusBadge({ value, label, className = "" }) {
  if (!value && !label) return null;
  const key = String(value || "").toLowerCase();
  const cfg = STYLES[key] || { cls: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]", Icon: Clock };
  const Icon = cfg.Icon;
  return (
    <span
      className={`status-badge inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.cls} ${className}`}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{label || humanize(value)}</span>
    </span>
  );
}

export default StatusBadge;
