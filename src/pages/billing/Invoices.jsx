import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, CreditCard, FileText, Printer, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { invoiceApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE } from "../../constants/enums";
import {
  Button,
  Card,
  DataTable,
  DatePicker,
  EmptyState,
  ErrorBox,
  Loading,
  Money,
  PageHeader,
  Pagination,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
} from "../../components/ui";
import { errorMessage, formatDate, humanize } from "../../utils/format";

const STATUSES = ["open", "paid", "failed", "void", "refunded"];

export function InvoiceList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const customer = user?.role === ROLE.CUSTOMER;
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [search, setSearch] = useState("");
  const [dueBefore, setDueBefore] = useState("");
  const pageSize = 10;

  const params = { page, page_size: pageSize, ...(status ? { status } : {}) };
  const { data, isLoading, error } = useQuery({
    queryKey: ["invoices", customer, params],
    queryFn: () => (customer ? invoiceApi.mine(params) : invoiceApi.list(params)),
  });

  const onStatus = (val) => {
    setPage(1);
    setStatus(val);
    setSearchParams(val ? { status: val } : {}, { replace: true });
  };

  const items = useMemo(() => {
    let list = data?.items || [];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (i) =>
          (i.invoice_number || "").toLowerCase().includes(q) ||
          (i.customer_name || "").toLowerCase().includes(q)
      );
    }
    if (dueBefore) {
      const limit = new Date(dueBefore).getTime();
      list = list.filter((i) => i.due_date && new Date(i.due_date).getTime() <= limit);
    }
    return list;
  }, [data, search, dueBefore]);

  const paidTotal = items.filter((i) => i.status === "paid").reduce((s, i) => s + Number(i.total), 0);
  const openTotal = items.filter((i) => i.status === "open").reduce((s, i) => s + Number(i.total), 0);
  const failedTotal = items.filter((i) => i.status === "failed").reduce((s, i) => s + Number(i.total), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoice Management"
        subtitle="Track issued invoices, due dates, tax breakdowns, and payment statuses."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Paid Volume" value={<Money value={paidTotal} />} icon={<CheckCircle2 className="size-5" />} tone="success" />
        <StatCard title="Open Receivables" value={<Money value={openTotal} />} icon={<Clock className="size-5" />} tone="warning" />
        <StatCard title="Failed / Overdue" value={<Money value={failedTotal} />} icon={<XCircle className="size-5" />} tone={failedTotal > 0 ? "danger" : "neutral"} />
      </div>

      <Card>
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4">
          <div className="w-full md:max-w-xs">
            <SearchBar
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder="Search invoice # or customer…"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <DatePicker
              aria-label="Due on or before"
              value={dueBefore}
              onChange={setDueBefore}
              wrapperClassName="w-44"
            />
            <Select
              size="sm"
              aria-label="Filter by invoice status"
              value={status}
              onChange={(e) => onStatus(e.target.value)}
              placeholder="All statuses"
              options={STATUSES.map((s) => ({ value: s, label: humanize(s) }))}
              wrapperClassName="w-40"
            />
          </div>
        </div>

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorBox error={error} />
        ) : (
          <>
            <DataTable
              caption="Invoices"
              data={items}
              emptyState={<EmptyState title="No invoices found" text="Try adjusting your status or date filters." icon={<FileText className="size-5" />} />}
              columns={[
                {
                  key: "invoice_number",
                  label: "Invoice",
                  sortable: true,
                  render: (i) => (
                    <Link className="font-semibold text-[#2563EB] hover:underline tabular-nums" to={`/invoices/${i.id}`}>
                      {i.invoice_number}
                    </Link>
                  ),
                },
                ...(!customer
                  ? [{ key: "customer_name", label: "Customer", sortable: true, render: (i) => i.customer_name || `#${i.customer_id}` }]
                  : []),
                {
                  key: "period_start",
                  label: "Billing Period",
                  type: "date",
                  sortable: true,
                  render: (i) => (
                    <span className="whitespace-nowrap text-xs text-[#64748B]">
                      {formatDate(i.period_start)} – {formatDate(i.period_end)}
                    </span>
                  ),
                },
                {
                  key: "total",
                  label: "Total",
                  type: "money",
                  sortable: true,
                  align: "right",
                  render: (i) => <Money value={i.total} className="font-semibold" />,
                },
                { key: "status", label: "Status", sortable: true, render: (i) => <StatusBadge value={i.status} /> },
                { key: "due_date", label: "Due Date", type: "date", sortable: true, render: (i) => formatDate(i.due_date) },
              ]}
              renderMobileCard={(i) => (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <Link className="font-semibold text-[#2563EB]" to={`/invoices/${i.id}`}>
                      {i.invoice_number}
                    </Link>
                    <StatusBadge value={i.status} />
                  </div>
                  {!customer && <div className="text-xs text-[#64748B]">{i.customer_name}</div>}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-sm">
                    <Money value={i.total} className="font-bold" />
                    <span className="text-xs text-[#64748B]">Due {formatDate(i.due_date)}</span>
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

export function InvoiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: inv, isLoading, error } = useQuery({
    queryKey: ["invoice", id],
    queryFn: () => invoiceApi.get(id),
  });
  const pay = useMutation({
    mutationFn: () => invoiceApi.pay(id),
    onSuccess: () => {
      toast.success("Payment submitted");
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const canPay =
    ["open", "failed"].includes(inv.status) &&
    Number(inv.total) > 0 &&
    (user?.role === ROLE.CUSTOMER || user?.role === ROLE.ORG_ADMIN);

  return (
    <div className="space-y-6">
      <PageHeader title={inv.invoice_number} subtitle={`Issued ${formatDate(inv.issued_at)}`}>
        <Link to="/invoices" className="print:hidden">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
            Back to Invoices
          </Button>
        </Link>
        <Button
          variant="secondary"
          size="sm"
          className="print:hidden"
          onClick={() => window.print()}
          leftIcon={<Printer className="size-4" />}
        >
          Print / Save PDF
        </Button>
        {canPay && (
          <Button
            size="sm"
            className="print:hidden"
            loading={pay.isPending}
            onClick={() => pay.mutate()}
            leftIcon={<CreditCard className="size-4" />}
          >
            {inv.status === "failed" ? "Retry Payment" : "Pay Now"}
          </Button>
        )}
      </PageHeader>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6 mb-6">
          <div>
            <div className="text-xl font-bold text-[#0F172A]">SubFlow</div>
            <div className="text-xs text-[#64748B] mt-0.5">Subscription Billing Statement</div>
          </div>
          <div className="text-right space-y-1">
            <div className="text-sm font-bold text-[#0F172A] tabular-nums">{inv.invoice_number}</div>
            <StatusBadge value={inv.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-6">
          <div>
            <div className="text-xs text-[#64748B]">Customer</div>
            <div className="font-medium text-[#0F172A] mt-0.5">{inv.customer_name || `#${inv.customer_id}`}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Issued Date</div>
            <div className="font-medium text-[#0F172A] mt-0.5">{formatDate(inv.issued_at)}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Due Date</div>
            <div className="font-medium text-[#0F172A] mt-0.5">{formatDate(inv.due_date)}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Paid Date</div>
            <div className="font-medium text-[#0F172A] mt-0.5">{formatDate(inv.paid_at)}</div>
          </div>
        </div>

        <DataTable
          caption="Invoice line items"
          data={inv.items || []}
          columns={[
            { key: "description", label: "Description" },
            { key: "item_type", label: "Type", render: (it) => humanize(it.item_type) },
            { key: "quantity", label: "Qty", align: "right" },
            { key: "unit_amount", label: "Unit Price", align: "right", render: (it) => <Money value={it.unit_amount} /> },
            { key: "amount", label: "Amount", align: "right", render: (it) => <Money value={it.amount} className="font-semibold" /> },
          ]}
        />

        <div className="ml-auto w-full sm:max-w-xs mt-6 space-y-2 text-sm border-t border-[#E2E8F0] pt-4">
          <div className="flex justify-between text-[#64748B]">
            <span>Subtotal</span>
            <Money value={inv.subtotal} />
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>Discount</span>
            <Money value={inv.discount_amount} />
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>Tax</span>
            <Money value={inv.tax_amount} />
          </div>
          <div className="flex justify-between text-base font-bold text-[#0F172A] border-t border-[#E2E8F0] pt-2">
            <span>Total</span>
            <Money value={inv.total} />
          </div>
        </div>
      </Card>
    </div>
  );
}
