import { useState } from "react";
import { formatMoney } from "../../utils/format";

/**
 * Minimal, crisp SVG Revenue Bar Chart with hover tooltips (no heavy library required).
 */
export function RevenueBarChart({ data = [], height = 220 }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-[#64748B]">
        No revenue data available for this period.
      </div>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => Number(d.revenue || 0)));
  const niceMax = Math.ceil(maxVal / 5000) * 5000 || maxVal;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((t) => Math.round(niceMax * t));

  return (
    <div className="w-full">
      <div className="relative" style={{ height: `${height}px` }}>
        {/* Horizontal Y-axis gridlines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {ticks.map((t, idx) => (
            <div key={idx} className="flex items-center gap-2 w-full">
              <span className="w-12 text-right text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                ${t >= 1000 ? `${Math.round(t / 1000)}k` : t}
              </span>
              <div className="flex-1 border-b border-dashed border-[#E2E8F0]" />
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="absolute inset-0 pl-14 pr-2 pt-2 pb-1 flex items-end gap-3 sm:gap-5">
          {data.map((d, idx) => {
            const val = Number(d.revenue || 0);
            const pct = Math.max(4, (val / niceMax) * 100);
            const active = hoveredIdx === idx;
            return (
              <div
                key={d.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
              >
                {active && (
                  <div className="absolute -top-9 z-10 whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white shadow-md tabular-nums">
                    {d.month}: {formatMoney(val)}
                  </div>
                )}
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full max-w-11 rounded-t-md transition-all duration-200 ${
                    active ? "bg-[#1D4ED8]" : "bg-[#2563EB]/85 group-hover:bg-[#1D4ED8]"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* X-axis labels */}
      <div className="pl-14 pr-2 mt-2 flex items-center gap-3 sm:gap-5">
        {data.map((d) => (
          <div key={d.month} className="flex-1 text-center text-xs font-medium text-[#64748B]">
            {d.month}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Clean horizontal progress breakdown for subscription tiers or ticket categories.
 */
export function BreakdownBars({ items = [] }) {
  const total = Math.max(1, items.reduce((acc, i) => acc + Number(i.value || 0), 0));
  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const val = Number(item.value || 0);
        const pct = Math.round((val / total) * 100);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#0F172A]">{item.label}</span>
              <span className="text-[#64748B] tabular-nums">
                {item.displayValue ?? val} ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: item.color || "#2563EB" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Clean SVG compliance ring for SLA metrics.
 */
export function SlaRing({ label, value }) {
  const pct = value === null || value === undefined ? 0 : Math.min(100, Math.max(0, Number(value)));
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const stroke = pct >= 90 ? "#16A34A" : pct >= 70 ? "#D97706" : "#DC2626";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-22 flex items-center justify-center">
        <svg className="size-22 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
          <circle cx="42" cy="42" r={r} fill="none" stroke="#E2E8F0" strokeWidth="7" />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={value === null || value === undefined ? "#CBD5E1" : stroke}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-sm font-bold text-[#0F172A] tabular-nums">
          {value === null || value === undefined ? "—" : `${pct}%`}
        </span>
      </div>
      <span className="text-xs font-medium text-[#64748B] text-center">{label}</span>
    </div>
  );
}
