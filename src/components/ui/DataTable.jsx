import { useId, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * Accessible, sortable, responsive DataTable.
 * - Uses semantic <table>, <caption>, <thead>, <tbody>, <th scope="col">.
 * - Puts <button type="button"> inside sortable <th> and sets aria-sort only on the active column.
 * - Announces sort updates via a visually hidden role="status" live region.
 * - Renders clean stacked cards on narrow screens when `renderMobileCard` is provided.
 */
export function DataTable({
  caption = "Data table",
  columns = [],
  data = [],
  keyFn = (row, idx) => row?.id ?? idx,
  emptyState = null,
  renderMobileCard = null,
  onRowClick = null,
  initialSort = null, // { key, direction: 'ascending' | 'descending' }
  className = "",
}) {
  const captionId = useId();
  const [sort, setSort] = useState(initialSort);
  const [statusMsg, setStatusMsg] = useState("");

  const sortedData = useMemo(() => {
    if (!sort?.key) return data;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return data;
    const factor = sort.direction === "ascending" ? 1 : -1;
    const getVal = (row) => {
      if (col.sortValue) return col.sortValue(row);
      return row?.[col.key];
    };
    return [...data].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (va === vb) return 0;
      if (va === null || va === undefined || va === "") return 1;
      if (vb === null || vb === undefined || vb === "") return -1;
      if (col.type === "number" || col.type === "money") {
        return factor * (Number(va) - Number(vb));
      }
      if (col.type === "date") {
        return factor * (new Date(va).getTime() - new Date(vb).getTime());
      }
      return factor * collator.compare(String(va), String(vb));
    });
  }, [data, columns, sort]);

  const handleSort = (col) => {
    const nextDir =
      sort?.key === col.key && sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key: col.key, direction: nextDir });
    setStatusMsg(`Sorted by ${col.label}, ${nextDir}, ${data.length} rows`);
  };

  if (!data || data.length === 0) {
    return (
      emptyState || (
        <div className="py-12 text-center text-sm text-[#64748B]">No records found.</div>
      )
    );
  }

  return (
    <div className={className}>
      <div role="status" aria-live="polite" className="visually-hidden">
        {statusMsg}
      </div>

      {/* Desktop / Tablet semantic table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className={`${
          renderMobileCard ? "hidden md:block" : "block"
        } overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-[#2563EB]`}
      >
        <table className="w-full border-collapse text-left text-sm">
          <caption id={captionId} className="visually-hidden">
            {caption}
          </caption>
          <thead className="sticky top-0 z-10 bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <tr>
              {columns.map((col) => {
                const isSorted = sort?.key === col.key;
                const alignCls =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                    ? "text-center"
                    : "text-left";
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={isSorted ? sort.direction : undefined}
                    className={`text-xs font-semibold uppercase tracking-wider text-[#64748B] whitespace-nowrap ${alignCls} ${
                      col.sortable ? "p-0" : "px-4 py-3"
                    } ${col.headerClassName || ""}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className={`inline-flex items-center gap-1.5 w-full min-h-10 px-4 py-2.5 font-semibold uppercase tracking-wider text-xs text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]/70 transition-colors cursor-pointer ${
                          col.align === "right" ? "justify-end" : ""
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sort.direction === "ascending" ? (
                            <ArrowUp className="size-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white">
            {sortedData.map((row, idx) => (
              <tr
                key={keyFn(row, idx)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors hover:bg-[#F8FAFC] ${
                  onRowClick ? "cursor-pointer" : ""
                }`}
              >
                {columns.map((col) => {
                  const alignCls =
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                      ? "text-center"
                      : "text-left";
                  return (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-[#0F172A] align-middle ${alignCls} ${
                        col.cellClassName || ""
                      }`}
                    >
                      {col.render ? col.render(row) : row?.[col.key] ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      {renderMobileCard && (
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {sortedData.map((row, idx) => (
            <div
              key={keyFn(row, idx)}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5 shadow-xs"
            >
              {renderMobileCard(row)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DataTable;
