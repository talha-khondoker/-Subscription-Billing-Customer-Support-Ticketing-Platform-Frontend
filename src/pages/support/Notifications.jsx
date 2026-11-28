import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, CheckCheck } from "lucide-react";
import { notificationApi } from "../../api";
import {
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Loading,
  PageHeader,
  Pagination,
  Tabs,
} from "../../components/ui";
import { formatDateTime, humanize } from "../../utils/format";

export default function Notifications() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const pageSize = 15;
  const params = { page, page_size: pageSize, unread_only: filter === "unread" };

  const { data, isLoading, error } = useQuery({
    queryKey: ["notifications", params],
    queryFn: () => notificationApi.list(params),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["navbar-notifications"] });
    qc.invalidateQueries({ queryKey: ["unread-count"] });
  };
  const markOne = useMutation({ mutationFn: notificationApi.read, onSuccess: refresh });
  const markAll = useMutation({ mutationFn: notificationApi.readAll, onSuccess: refresh });

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle="Real-time billing alerts, payment retries, and SLA escalations.">
        <Tabs
          active={filter}
          onChange={(v) => {
            setPage(1);
            setFilter(v);
          }}
          tabs={[
            { value: "all", label: "All" },
            { value: "unread", label: "Unread", count: data?.unread_count || 0 },
          ]}
        />
        <Button
          variant="secondary"
          size="sm"
          disabled={!data?.unread_count}
          loading={markAll.isPending}
          onClick={() => markAll.mutate()}
          leftIcon={<CheckCheck className="size-4" />}
        >
          Mark all read
        </Button>
      </PageHeader>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} />
      ) : (
        <Card>
          {data.items.length === 0 ? (
            <EmptyState
              title="No notifications"
              text="You are completely caught up."
              icon={<Bell className="size-5" />}
            />
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {data.items.map((n) => (
                <li
                  key={n.id}
                  className={`py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4 ${
                    n.is_read ? "opacity-65" : ""
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-2 size-2 rounded-full shrink-0 ${
                        n.is_read ? "bg-[#CBD5E1]" : "bg-[#2563EB]"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">{n.title}</span>
                        <span className="rounded-full bg-[#F1F5F9] border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
                          {humanize(n.type)}
                        </span>
                      </div>
                      <p className="text-sm text-[#475569] mt-0.5">{n.message}</p>
                      <div className="text-xs text-[#94A3B8] mt-1">{formatDateTime(n.created_at)}</div>
                    </div>
                  </div>
                  {!n.is_read && (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => markOne.mutate(n.id)}
                      leftIcon={<Check className="size-3" />}
                    >
                      Mark read
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
        </Card>
      )}
    </div>
  );
}
