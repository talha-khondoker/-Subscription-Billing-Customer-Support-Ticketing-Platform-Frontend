import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page = 1, pageSize = 10, total = 0, onChange, className = "" }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  const getPages = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const items = [1];
    if (page > 3) items.push("...");
    for (let p = Math.max(2, page - 1); p <= Math.min(totalPages - 1, page + 1); p++) {
      items.push(p);
    }
    if (page < totalPages - 2) items.push("...");
    items.push(totalPages);
    return items;
  };

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0] mt-4 ${className}`}
    >
      <p className="text-xs text-[#64748B] tabular-nums">
        Showing <span className="font-medium text-[#0F172A]">{start}</span> to{" "}
        <span className="font-medium text-[#0F172A]">{end}</span> of{" "}
        <span className="font-medium text-[#0F172A]">{total}</span> results
      </p>

      {totalPages > 1 && (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            aria-label="Previous page"
            className="inline-flex items-center justify-center size-8 rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          {getPages().map((p, idx) =>
            p === "..." ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-xs text-[#64748B]">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? "page" : undefined}
                onClick={() => onChange(p)}
                className={`inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                  p === page
                    ? "bg-[#2563EB] text-white border border-[#2563EB]"
                    : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
            aria-label="Next page"
            className="inline-flex items-center justify-center size-8 rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}

export default Pagination;
