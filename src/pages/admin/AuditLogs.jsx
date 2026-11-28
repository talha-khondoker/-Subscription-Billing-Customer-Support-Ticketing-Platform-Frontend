import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { auditApi } from "../../api";
import {
  Card,
  DataTable,
  DatePicker,
  EmptyState,
  ErrorBox,
  Input,
  Loading,
  PageHeader,
  Pagination,
  SearchBar,
} from "../../components/ui";
import { useDebounce } from "../../hooks/useDebounce";
import { formatDateTime } from "../../utils/format";

export default function AuditLogs() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ entity: "", actor: "", date_from: "", date_to: "" });
  const debouncedEntity = useDebounce(filters.entity, 250);
  const pageSize = 20;

  const effective = { ...filters, entity: debouncedEntity };
  const params = {
    page,
    page_size: pageSize,
    ...Object.fromEntries(Object.entries(effective).filter(([, v]) => v)),
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["audit", params],
    queryFn: () => auditApi.list(params),
  });

  const set = (k) => (val) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [k]: val }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Immutable security and configuration trail across billing and support actions."
      />

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <SearchBar
            size="sm"
            value={filters.entity}
            onChange={set("entity")}
            placeholder="Entity (e.g. subscription, ticket)"
          />
          <Input
            type="number"
            min="1"
            placeholder="Actor user ID"
            value={filters.actor}
            onChange={(e) => set("actor")(e.target.value)}
            className="min-h-8.5 text-xs"
          />
          <DatePicker aria-label="From date" value={filters.date_from} onChange={set("date_from")} />
          <DatePicker aria-label="To date" value={filters.date_to} onChange={set("date_to")} />
        </div>

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorBox error={error} />
        ) : (
          <>
            <DataTable
              caption="Audit log entries"
              data={data.items}
              emptyState={<EmptyState title="No audit logs" text="Events matching your filters will appear here." icon={<Activity className="size-5" />} />}
              columns={[
                { key: "created_at", label: "Timestamp", type: "date", sortable: true, render: (l) => <span className="whitespace-nowrap text-xs text-[#64748B]">{formatDateTime(l.created_at)}</span> },
                { key: "actor_name", label: "Actor", sortable: true, render: (l) => l.actor_name || (l.actor_id ? `User #${l.actor_id}` : "System") },
                { key: "action", label: "Action", sortable: true, render: (l) => <code className="rounded bg-[#F1F5F9] px-2 py-0.5 text-xs font-mono text-[#0F172A]">{l.action}</code> },
                { key: "entity_type", label: "Entity", render: (l) => `${l.entity_type}${l.entity_id ? ` #${l.entity_id}` : ""}` },
                {
                  key: "changes",
                  label: "Diff",
                  render: (l) =>
                    l.old_values || l.new_values ? (
                      <details className="text-xs">
                        <summary className="cursor-pointer text-[#2563EB] hover:underline font-medium">View JSON</summary>
                        <pre className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[11px] max-w-xs overflow-auto">
                          {JSON.stringify({ old: l.old_values, new: l.new_values }, null, 2)}
                        </pre>
                      </details>
                    ) : (
                      "—"
                    ),
                },
              ]}
              renderMobileCard={(l) => (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-semibold text-[#2563EB]">{l.action}</code>
                    <span className="text-[11px] text-[#64748B]">{formatDateTime(l.created_at)}</span>
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {l.actor_name || "System"} · {l.entity_type} {l.entity_id ? `#${l.entity_id}` : ""}
                  </div>
                </>
              )}
            />
            <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
