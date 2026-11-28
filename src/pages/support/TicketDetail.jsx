import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock, Send } from "lucide-react";
import toast from "react-hot-toast";
import { ticketApi, userApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE, TICKET_PRIORITIES } from "../../constants/enums";
import {
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Loading,
  Money,
  PageHeader,
  Select,
  SlaTimer,
  StatusBadge,
  Textarea,
} from "../../components/ui";
import { errorMessage, formatDate, formatDateTime, humanize } from "../../utils/format";

function BillingContext({ id }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["billing-ctx", id],
    queryFn: () => ticketApi.billingContext(id),
  });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const sub = data.subscription;

  return (
    <Card title="Customer Billing Context">
      <div className="space-y-4 text-sm">
        {data.alerts.map((a, i) => (
          <div
            key={i}
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]"
          >
            <AlertTriangle className="size-4 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span>{a}</span>
          </div>
        ))}

        <div>
          <div className="font-semibold text-[#0F172A]">
            {data.customer.id ? (
              <Link className="text-[#2563EB] hover:underline" to={`/customers/${data.customer.id}`}>
                {data.customer.name}
              </Link>
            ) : (
              data.customer.name
            )}
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">
            {data.customer.email}
            {data.customer.company_name ? ` · ${data.customer.company_name}` : ""}
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] pt-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Subscription
          </div>
          {sub ? (
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#0F172A]">{sub.plan_name}</span>
                <StatusBadge value={sub.status} />
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                <Money value={sub.plan_price} /> / {sub.billing_period} · renews{" "}
                {formatDate(sub.next_billing_date || sub.current_period_end)}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#64748B]">No active subscription</div>
          )}
        </div>

        <div className="border-t border-[#E2E8F0] pt-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Recent Invoices
          </div>
          {data.invoices.length === 0 ? (
            <span className="text-xs text-[#64748B]">None</span>
          ) : (
            <ul className="space-y-1.5">
              {data.invoices.slice(0, 3).map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-2 text-xs">
                  <Link className="text-[#2563EB] hover:underline font-medium" to={`/invoices/${i.id}`}>
                    {i.invoice_number}
                  </Link>
                  <span className="flex items-center gap-1.5">
                    <Money value={i.total} />
                    <StatusBadge value={i.status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}

const NEXT_STATUS = {
  open: ["in_progress", "waiting_customer"],
  in_progress: ["waiting_customer"],
  waiting_customer: ["in_progress"],
  escalated: ["in_progress"],
  resolved: ["in_progress", "closed"],
  closed: [],
};

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const staff = user?.role === ROLE.ORG_ADMIN || user?.role === ROLE.AGENT;
  const isAdmin = user?.role === ROLE.ORG_ADMIN;
  const isAgent = user?.role === ROLE.AGENT;
  const [text, setText] = useState("");
  const [internal, setInternal] = useState(false);
  const internalMode = isAdmin || internal;

  const { data: t, isLoading, error } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => ticketApi.get(id),
  });
  const agents = useQuery({
    queryKey: ["agents"],
    queryFn: userApi.agents,
    enabled: isAdmin,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["ticket", id] });
    qc.invalidateQueries({ queryKey: ["tickets"] });
  };
  const ok = (msg) => () => {
    if (msg) toast.success(msg);
    refresh();
  };
  const fail = (e) => toast.error(errorMessage(e));

  const send = useMutation({
    mutationFn: () => (internalMode ? ticketApi.note(id, text) : ticketApi.reply(id, text)),
    onSuccess: () => {
      setText("");
      ok()();
    },
    onError: fail,
  });
  const update = useMutation({ mutationFn: (body) => ticketApi.update(id, body), onSuccess: ok("Ticket updated"), onError: fail });
  const assign = useMutation({ mutationFn: (agentId) => ticketApi.assign(id, Number(agentId)), onSuccess: ok("Ticket assigned"), onError: fail });
  const escalate = useMutation({ mutationFn: () => ticketApi.escalate(id, null), onSuccess: ok("Ticket escalated"), onError: fail });
  const resolve = useMutation({ mutationFn: () => ticketApi.resolve(id, null), onSuccess: ok("Ticket resolved"), onError: fail });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const closed = ["resolved", "closed"].includes(t.status);
  const isClosed = t.status === "closed";

  return (
    <div className="space-y-6">
      <PageHeader title={`#${t.id} ${t.subject}`} subtitle={`Opened by ${t.customer_name} · ${formatDateTime(t.created_at)}`}>
        <Link to="/tickets">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
            Back to Tickets
          </Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <Card>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <StatusBadge value={t.status} />
              <StatusBadge value={t.priority} />
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                {humanize(t.category)}
              </span>
            </div>
            <p className="text-sm text-[#0F172A] whitespace-pre-wrap leading-relaxed">{t.description}</p>
          </Card>

          <Card title="Conversation">
            {t.messages.length === 0 ? (
              <EmptyState title="No messages yet" text="Add a reply or internal note below." />
            ) : (
              <div className="space-y-4">
                {t.messages.map((m) => {
                  const mine = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-4 ${
                        m.is_internal
                          ? "border-[#FDE68A] bg-[#FFFBEB]"
                          : mine
                          ? "border-[#BFDBFE] bg-[#EFF6FF]/60"
                          : "border-[#E2E8F0] bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#0F172A]">{m.sender_name}</span>
                          <span className="text-[#64748B]">({humanize(m.sender_role)})</span>
                          {m.is_internal && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                              <Lock className="size-2.5" aria-hidden="true" /> Internal Note
                            </span>
                          )}
                        </div>
                        <time className="text-[11px] text-[#64748B]">{formatDateTime(m.created_at)}</time>
                      </div>
                      <p className="text-sm text-[#0F172A] whitespace-pre-wrap">{m.body}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {!isClosed ? (
              <form
                className="mt-5 pt-5 border-t border-[#E2E8F0] space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (text.trim()) send.mutate();
                }}
              >
                <Textarea
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    internalMode
                      ? "Write an internal team note (hidden from customer)…"
                      : t.status === "resolved" && !staff
                      ? "Reply to reopen this ticket…"
                      : "Write a reply…"
                  }
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {isAgent ? (
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={internal}
                        onChange={(e) => setInternal(e.target.checked)}
                        className="size-4 rounded border-[#E2E8F0] accent-[#D97706]"
                      />
                      <span>Internal note only</span>
                    </label>
                  ) : isAdmin ? (
                    <span className="text-xs text-[#64748B]">
                      Org Admins post internal notes; assigned agents reply publicly.
                    </span>
                  ) : (
                    <span />
                  )}
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!text.trim()}
                    loading={send.isPending}
                    leftIcon={<Send className="size-3.5" />}
                  >
                    {internalMode ? "Add Internal Note" : t.status === "resolved" ? "Reply & Reopen" : "Send Reply"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="mt-4 text-xs text-[#64748B]">
                This ticket is closed. Please open a new ticket for further assistance.
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 min-w-0">
          <Card title="SLA Tracking">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#64748B]">First Response</span>
                <SlaTimer
                  seconds={t.first_response_remaining_seconds}
                  breached={t.first_response_breached}
                  doneAt={t.first_responded_at}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#64748B]">Resolution</span>
                <SlaTimer
                  seconds={t.resolution_remaining_seconds}
                  breached={t.resolution_breached}
                  doneAt={t.resolved_at}
                />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                <span className="text-[#64748B]">Assigned Agent</span>
                <span className="font-medium text-[#0F172A]">{t.assigned_agent_name || "Unassigned"}</span>
              </div>
            </div>
          </Card>

          {staff && (
            <Card title="Ticket Controls">
              <div className="space-y-3">
                <Select
                  label="Status"
                  size="sm"
                  value={t.status}
                  disabled={!(NEXT_STATUS[t.status] || []).length}
                  onChange={(e) => update.mutate({ status: e.target.value })}
                  options={[t.status, ...(NEXT_STATUS[t.status] || [])].map((s) => ({
                    value: s,
                    label: humanize(s),
                  }))}
                />
                <Select
                  label="Priority"
                  size="sm"
                  value={t.priority}
                  onChange={(e) => update.mutate({ priority: e.target.value })}
                  options={TICKET_PRIORITIES.map((s) => ({ value: s, label: humanize(s) }))}
                />
                {isAdmin && (
                  <Select
                    label="Assign to Agent"
                    size="sm"
                    placeholder="Select agent…"
                    value={t.assigned_agent_id ? String(t.assigned_agent_id) : ""}
                    onChange={(e) => e.target.value && assign.mutate(e.target.value)}
                    options={(agents.data || [])
                      .filter((a) => a.is_active)
                      .map((a) => ({ value: String(a.id), label: a.full_name }))}
                  />
                )}
                {!closed && (
                  <div className="flex gap-2 pt-2">
                    {isAgent && (
                      <Button
                        variant="warning-outline"
                        size="sm"
                        className="flex-1"
                        disabled={t.status === "escalated"}
                        loading={escalate.isPending}
                        onClick={() => escalate.mutate()}
                      >
                        Escalate
                      </Button>
                    )}
                    <Button
                      variant="success"
                      size="sm"
                      className="flex-1"
                      loading={resolve.isPending}
                      onClick={() => resolve.mutate()}
                      leftIcon={<CheckCircle2 className="size-3.5" />}
                    >
                      Resolve
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          )}

          {staff && <BillingContext id={id} />}
        </div>
      </div>
    </div>
  );
}
