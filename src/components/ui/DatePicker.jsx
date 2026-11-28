import { useId } from "react";
import { Calendar } from "lucide-react";

const PRESETS = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
  { label: "Last 12 months", days: 365 },
];

export function DatePicker({
  label,
  value = "",
  onChange,
  min,
  max,
  id: providedId,
  className = "",
  wrapperClassName = "",
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[#0F172A]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <Calendar
          className="pointer-events-none absolute left-3 size-4 text-[#64748B]"
          aria-hidden="true"
        />
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange?.(e.target.value)}
          className={`min-h-9.5 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#0F172A] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}

export function DateRangePicker({
  startDate = "",
  endDate = "",
  presetDays = 30,
  onRangeChange,
  onPresetChange,
  showPresets = true,
  className = "",
}) {
  const startId = useId();
  const endId = useId();

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {showPresets && onPresetChange && (
        <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white p-0.5 shadow-xs">
          {PRESETS.map((p) => (
            <button
              key={p.days}
              type="button"
              onClick={() => onPresetChange(p.days)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                presetDays === p.days
                  ? "bg-[#2563EB] text-white"
                  : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {onRangeChange && (
        <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 shadow-xs">
          <Calendar className="size-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
          <label htmlFor={startId} className="visually-hidden">
            From date
          </label>
          <input
            id={startId}
            type="date"
            value={startDate}
            onChange={(e) => onRangeChange({ startDate: e.target.value, endDate })}
            className="bg-transparent text-xs text-[#0F172A] focus:outline-none cursor-pointer"
          />
          <span className="text-xs text-[#64748B]" aria-hidden="true">
            –
          </span>
          <label htmlFor={endId} className="visually-hidden">
            To date
          </label>
          <input
            id={endId}
            type="date"
            value={endDate}
            onChange={(e) => onRangeChange({ startDate, endDate: e.target.value })}
            className="bg-transparent text-xs text-[#0F172A] focus:outline-none cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}

export default DatePicker;
