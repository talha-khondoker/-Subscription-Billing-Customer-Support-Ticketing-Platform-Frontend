import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Clock, CreditCard, History, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { paymentApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE } from "../../constants/enums";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorBox,
  Input,
  Loading,
  Modal,
  Money,
  PageHeader,
  Pagination,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
  Tabs,
} from "../../components/ui";
import { errorMessage, formatDate, formatDateTime, humanize } from "../../utils/format";

function AttemptsModal({ payment, onClose }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["attempts", payment?.id],
    queryFn: () => paymentApi.attempts(payment.id),
    enabled: !!payment,
  });
  const rows = Array.isArray(data) ? data : data?.items || [];

  return (
    <Modal open={!!payment} title={`Payment Attempts — #${payment?.id}`} onClose={onClose}>
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} />
      ) : rows.length === 0 ? (
        <EmptyState title="No attempts recorded" text="Gateway attempt logs will appear here." />
      ) : (
        <ul className="divide-y divide-[#E2E8F0] text-sm">
          {rows.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <div className="font-medium text-[#0F172A]">Attempt #{a.attempt_number}</div>
                <div className="text-xs text-[#64748B] mt-0.5">{formatDateTime(a.attempted_at)}</div>
                {a.next_retry_at && (
                  <div className="text-xs font-medium text-[#D97706] mt-1">
                    Next retry scheduled: {formatDateTime(a.next_retry_at)}
                  </div>
                )}
              </div>
              <StatusBadge value={a.status} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end pt-4 mt-4 border-t border-[#E2E8F0]">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}

function RefundModal({ payment, onClose }) {
  const qc = useQueryClient();
  const [amount, setAmount] = useState(payment ? String(payment.amount) : "");
  const [reason, setReason] = useState("");
  const refund = useMutation({
    mutationFn: () =>
      paymentApi.refund(payment.id, {
        amount: String(amount),
        ...(reason ? { reason } : {}),
      }),
    onSuccess: () => {
      toast.success("Refund issued successfully");
      qc.invalidateQueries();
      onClose();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <Modal
      open={!!payment}
      title={`Issue Refund — Payment #${payment?.id}`}
      description="Pre-filled for full refund. Lower the amount for a partial refund."
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          refund.mutate();
        }}
      >
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm flex items-center justify-between">
          <span className="text-[#64748B]">Original settled amount</span>
          <Money value={payment?.amount} className="font-bold text-[#0F172A]" />
        </div>
        <Input
          label="Refund Amount (USD)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <Input
          label="Reason (optional)"
          maxLength={1000}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Customer billing adjustment"
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="warning" loading={refund.isPending}>
            Confirm Refund
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function RefundList() {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { data, isLoading, error } = useQuery({
    queryKey: ["refunds", page],
    queryFn: () => paymentApi.refunds({ page, page_size: pageSize }),
  });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  return (
    <Card>
      <DataTable
        caption="Refund transactions"
        data={data.items}
        emptyState={<EmptyState title="No refunds issued" text="Processed refunds will be listed here." />}
        columns={[
          { key: "created_at", label: "Date", type: "date", sortable: true, render: (r) => formatDate(r.created_at) },
          { key: "payment_id", label: "Payment", render: (r) => <span className="font-mono text-xs">#{r.payment_id}</span> },
          { key: "invoice_id", label: "Invoice", render: (r) => <span className="font-mono text-xs">#{r.invoice_id}</span> },
          { key: "amount", label: "Amount", type: "money", sortable: true, align: "right", render: (r) => <Money value={r.amount} className="font-semibold" /> },
          { key: "reason", label: "Reason", render: (r) => r.reason || "—" },
          { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
        ]}
        renderMobileCard={(r) => (
          <>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">Payment #{r.payment_id}</span>
              <StatusBadge value={r.status} />
            </div>
            <div className="text-xs text-[#64748B]">Invoice #{r.invoice_id} · {formatDate(r.created_at)}</div>
            <div className="font-bold text-sm pt-2 border-t border-[#E2E8F0]"><Money value={r.amount} /></div>
          </>
        )}
      />
      <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
    </Card>
  );
}

export default function Payments() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const customer = user?.role === ROLE.CUSTOMER;
  const isAdmin = user?.role === ROLE.ORG_ADMIN;

  const [tab, setTab] = useState("payments");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [search, setSearch] = useState("");
  const [attempts, setAttempts] = useState(null);
  const [refunding, setRefunding] = useState(null);
  const pageSize = 10;

  const params = { page, page_size: pageSize, ...(status ? { status } : {}) };
  const { data, isLoading, error } = useQuery({
    queryKey: ["payments", customer, params],
    queryFn: () => (customer ? paymentApi.mine(params) : paymentApi.list(params)),
    enabled: tab === "payments",
  });

  const onStatus = (val) => {
    setPage(1);
    setStatus(val);
    setSearchParams(val ? { status: val } : {}, { replace: true });
  };

  const items = useMemo(() => {
    const list = data?.items || [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (p) =>
        (p.customer_name || "").toLowerCase().includes(q) ||
        String(p.invoice_id).includes(q) ||
        (p.method || "").toLowerCase().includes(q)
    );
  }, [data, search]);

  const succeededAmt = items.filter((p) => p.status === "succeeded").reduce((s, p) => s + Number(p.amount), 0);
  const pendingAmt = items.filter((p) => p.status === "pending").reduce((s, p) => s + Number(p.amount), 0);
  const failedAmt = items.filter((p) => p.status === "failed").reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Management"
        subtitle="Review gateway settlements, retry attempts, pending payments, and refunds."
      >
        {isAdmin && (
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { value: "payments", label: "Transactions" },
              { value: "refunds", label: "Refunds" },
            ]}
          />
        )}
      </PageHeader>

      {tab === "payments" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Settled" value={<Money value={succeededAmt} />} icon={<CheckCircle2 className="size-5" />} tone="success" />
          <StatCard title="Pending Settlement" value={<Money value={pendingAmt} />} icon={<Clock className="size-5" />} tone="warning" />
          <StatCard title="Failed / At Risk" value={<Money value={failedAmt} />} icon={<AlertCircle className="size-5" />} tone={failedAmt > 0 ? "danger" : "neutral"} />
        </div>
      )}

      {tab === "refunds" ? (
        <RefundList />
      ) : (
        <Card>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
            <div className="w-full sm:max-w-xs">
              <SearchBar
                size="sm"
                value={search}
                onChange={setSearch}
                placeholder="Search customer, invoice #, or method…"
              />
            </div>
            <Select
              size="sm"
              aria-label="Filter by payment status"
              value={status}
              onChange={(e) => onStatus(e.target.value)}
              placeholder="All statuses"
              options={["pending", "succeeded", "failed", "refunded"].map((s) => ({
                value: s,
                label: humanize(s),
              }))}
              wrapperClassName="w-full sm:w-44"
            />
          </div>

          {isLoading ? (
            <Loading />
          ) : error ? (
            <ErrorBox error={error} />
          ) : (
            <>
              <DataTable
                caption="Payment transactions"
                data={items}
                emptyState={<EmptyState title="No payments found" text="Transactions matching your criteria will show up here." icon={<CreditCard className="size-5" />} />}
                columns={[
                  { key: "created_at", label: "Date", type: "date", sortable: true, render: (p) => formatDate(p.created_at) },
                  ...(!customer ? [{ key: "customer_name", label: "Customer", sortable: true, render: (p) => p.customer_name || `#${p.customer_id}` }] : []),
                  { key: "invoice_id", label: "Invoice", render: (p) => <span className="font-mono text-xs">#{p.invoice_id}</span> },
                  { key: "method", label: "Method", render: (p) => <span className="text-xs text-[#64748B]">{p.method || "Card"}</span> },
                  { key: "amount", label: "Amount", type: "money", sortable: true, align: "right", render: (p) => <Money value={p.amount} className="font-semibold" /> },
                  { key: "status", label: "Status", sortable: true, render: (p) => <StatusBadge value={p.status} /> },
                  { key: "failure_reason", label: "Details", render: (p) => <span className="text-xs text-[#DC2626]">{p.failure_reason || "—"}</span> },
                  {
                    key: "actions",
                    label: "Actions",
                    align: "right",
                    render: (p) => (
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => setAttempts(p)}
                          leftIcon={<History className="size-3" />}
                        >
                          Attempts
                        </Button>
                        {isAdmin && p.status === "succeeded" && (
                          <Button
                            variant="warning-outline"
                            size="xs"
                            onClick={() => setRefunding(p)}
                            leftIcon={<RotateCcw className="size-3" />}
                          >
                            Refund
                          </Button>
                        )}
                      </div>
                    ),
                  },
                ]}
                renderMobileCard={(p) => (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <Money value={p.amount} className="font-bold text-sm" />
                      <StatusBadge value={p.status} />
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Invoice #{p.invoice_id} · {formatDate(p.created_at)}
                      {!customer && ` · ${p.customer_name || `#${p.customer_id}`}`}
                    </div>
                    {p.failure_reason && <div className="text-xs text-[#DC2626]">{p.failure_reason}</div>}
                    <div className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
                      <Button variant="secondary" size="xs" onClick={() => setAttempts(p)}>Attempts</Button>
                      {isAdmin && p.status === "succeeded" && (
                        <Button variant="warning-outline" size="xs" onClick={() => setRefunding(p)}>Refund</Button>
                      )}
                    </div>
                  </>
                )}
              />
              <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
            </>
          )}
        </Card>
      )}

      {attempts && <AttemptsModal payment={attempts} onClose={() => setAttempts(null)} />}
      {refunding && <RefundModal payment={refunding} onClose={() => setRefunding(null)} />}
    </div>
  );
}
