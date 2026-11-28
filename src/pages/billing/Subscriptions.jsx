import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Pause, Play, Plus, RefreshCw, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { customerApi, planApi, subApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE, SUBSCRIPTION_STATUSES } from "../../constants/enums";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorBox,
  Loading,
  Modal,
  Money,
  PageHeader,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
} from "../../components/ui";
import { errorMessage, formatDate, humanize } from "../../utils/format";

const CANCEL_REASONS = [
  "Too expensive",
  "Missing features",
  "Temporary break / seasonal",
  "Switched to another tool",
  "Support or technical issue",
  "Other",
];

function CancelModal({ sub, onClose, onDone, onPauseInstead, pending, adminView }) {
  const [reason, setReason] = useState("");
  const live = sub?.status === "active";
  return (
    <Modal
      open={!!sub}
      title={`Cancel ${sub?.plan_name || "subscription"}`}
      description={
        adminView
          ? `Manage cancellation for ${sub?.customer_name || "this customer"}.`
          : "Choose whether to cancel at the end of the billing cycle or immediately."
      }
      onClose={onClose}
    >
      <div className="space-y-4">
        {!live && (
          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]">
            This subscription is currently paused or past due, so cancelling will end it immediately.
          </div>
        )}

        <Select
          label="Cancellation reason (optional)"
          placeholder="Select a reason…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          options={CANCEL_REASONS.map((r) => ({ value: r, label: r }))}
        />

        {live && !adminView && onPauseInstead && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <span className="text-[#64748B]">Taking a temporary break? Pause billing without losing your setup.</span>
            <Button
              variant="secondary"
              size="xs"
              disabled={pending}
              onClick={() => onPauseInstead(sub.id)}
            >
              Pause instead
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
          <Button variant="secondary" onClick={onClose}>
            Keep subscription
          </Button>
          {live && (
            <Button variant="warning" loading={pending} onClick={() => onDone(true, reason)}>
              Cancel at period end
            </Button>
          )}
          <Button variant="danger" loading={pending} onClick={() => onDone(false, reason)}>
            Cancel immediately
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function StaffSubscriptions({ canManage }) {
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [search, setSearch] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [creating, setCreating] = useState(false);
  const [newSub, setNewSub] = useState({ customer_id: "", plan_id: "" });

  const params = status ? { subscription_status: status } : {};
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["subs", params],
    queryFn: () => subApi.list(params),
  });
  const plans = useQuery({ queryKey: ["plans"], queryFn: planApi.list, enabled: canManage });
  const customers = useQuery({
    queryKey: ["customers", "dropdown"],
    queryFn: () => customerApi.list({ page: 1, page_size: 50 }),
    enabled: canManage,
  });

  const cancel = useMutation({
    mutationFn: ({ atEnd, reason }) => subApi.cancel(cancelling.id, atEnd, reason),
    onSuccess: () => {
      toast.success("Subscription updated");
      setCancelling(null);
      qc.invalidateQueries({ queryKey: ["subs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const pause = useMutation({
    mutationFn: subApi.pause,
    onSuccess: () => {
      toast.success("Subscription paused");
      qc.invalidateQueries({ queryKey: ["subs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const resume = useMutation({
    mutationFn: subApi.resume,
    onSuccess: () => {
      toast.success("Subscription resumed");
      qc.invalidateQueries({ queryKey: ["subs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const create = useMutation({
    mutationFn: () => subApi.create(Number(newSub.plan_id), Number(newSub.customer_id)),
    onSuccess: () => {
      toast.success("Subscription created");
      setCreating(false);
      setNewSub({ customer_id: "", plan_id: "" });
      qc.invalidateQueries({ queryKey: ["subs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const onStatus = (val) => {
    setStatus(val);
    setSearchParams(val ? { status: val } : {}, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (s) =>
        (s.customer_name || "").toLowerCase().includes(q) ||
        (s.company_name || "").toLowerCase().includes(q) ||
        (s.plan_name || "").toLowerCase().includes(q)
    );
  }, [data, search]);

  const activeCount = data.filter((s) => s.status === "active").length;
  const pausedCount = data.filter((s) => s.status === "paused").length;
  const pastDueCount = data.filter((s) => s.status === "past_due").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Management"
        subtitle="Monitor customer billing cycles, plan tiers, pauses, and renewals."
      >
        {canManage && (
          <Button size="sm" onClick={() => setCreating(true)} leftIcon={<Plus className="size-4" />}>
            New subscription
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Active Subscriptions" value={activeCount} icon={<RefreshCw className="size-5" />} tone="success" />
        <StatCard title="Paused" value={pausedCount} icon={<Pause className="size-5" />} tone="warning" />
        <StatCard title="Past Due" value={pastDueCount} icon={<AlertTriangle className="size-5" />} tone={pastDueCount ? "danger" : "neutral"} />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
          <div className="w-full sm:max-w-xs">
            <SearchBar
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder="Filter by customer, company, or plan…"
            />
          </div>
          <Select
            size="sm"
            aria-label="Filter by subscription status"
            value={status}
            onChange={(e) => onStatus(e.target.value)}
            placeholder="All statuses"
            options={SUBSCRIPTION_STATUSES.map((s) => ({ value: s, label: humanize(s) }))}
            wrapperClassName="w-full sm:w-48"
          />
        </div>

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorBox error={error} />
        ) : (
          <DataTable
            caption="Organization subscriptions"
            data={filtered}
            emptyState={<EmptyState title="No subscriptions match" text="Try clearing filters or create a new subscription." />}
            columns={[
              {
                key: "customer_name",
                label: "Customer",
                sortable: true,
                render: (s) => (
                  <div>
                    <Link className="font-medium text-[#2563EB] hover:underline" to={`/customers/${s.customer_id}`}>
                      {s.customer_name || `#${s.customer_id}`}
                    </Link>
                    {s.company_name && <div className="text-xs text-[#64748B]">{s.company_name}</div>}
                  </div>
                ),
              },
              { key: "plan_name", label: "Plan", sortable: true, render: (s) => <span className="font-medium">{s.plan_name}</span> },
              {
                key: "plan_price",
                label: "Amount",
                type: "money",
                sortable: true,
                render: (s) => (
                  <span className="whitespace-nowrap">
                    <Money value={s.plan_price} className="font-medium" />
                    <span className="text-xs text-[#64748B]"> / {s.billing_period === "yearly" ? "yr" : "mo"}</span>
                  </span>
                ),
              },
              { key: "status", label: "Status", sortable: true, render: (s) => <StatusBadge value={s.status} /> },
              { key: "start_date", label: "Started", type: "date", sortable: true, render: (s) => formatDate(s.start_date) },
              {
                key: "current_period_end",
                label: "Period Ends",
                type: "date",
                sortable: true,
                render: (s) => (
                  <div>
                    <span className="whitespace-nowrap">{formatDate(s.current_period_end)}</span>
                    {s.cancel_at_period_end && (
                      <div className="text-[11px] font-medium text-[#D97706]">Cancels at period end</div>
                    )}
                  </div>
                ),
              },
              ...(canManage
                ? [
                    {
                      key: "actions",
                      label: "Actions",
                      align: "right",
                      render: (s) =>
                        s.status === "cancelled" ? null : (
                          <div className="inline-flex items-center gap-1.5">
                            {s.status === "active" && (
                              <Button
                                variant="secondary"
                                size="xs"
                                onClick={() => pause.mutate(s.id)}
                                leftIcon={<Pause className="size-3" />}
                              >
                                Pause
                              </Button>
                            )}
                            {s.status === "paused" && (
                              <Button
                                variant="secondary"
                                size="xs"
                                onClick={() => resume.mutate(s.id)}
                                leftIcon={<Play className="size-3" />}
                              >
                                Resume
                              </Button>
                            )}
                            <Button
                              variant="danger-outline"
                              size="xs"
                              onClick={() => setCancelling(s)}
                              leftIcon={<XCircle className="size-3" />}
                            >
                              Cancel
                            </Button>
                          </div>
                        ),
                    },
                  ]
                : []),
            ]}
            renderMobileCard={(s) => (
              <>
                <div className="flex items-center justify-between gap-2">
                  <Link className="font-semibold text-[#2563EB]" to={`/customers/${s.customer_id}`}>
                    {s.customer_name || `Customer #${s.customer_id}`}
                  </Link>
                  <StatusBadge value={s.status} />
                </div>
                <div className="text-sm text-[#0F172A]">
                  {s.plan_name} · <Money value={s.plan_price} /> / {s.billing_period === "yearly" ? "yr" : "mo"}
                </div>
                <div className="text-xs text-[#64748B]">
                  Renews {formatDate(s.current_period_end)}
                </div>
                {canManage && s.status !== "cancelled" && (
                  <div className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
                    {s.status === "active" && (
                      <Button variant="secondary" size="xs" onClick={() => pause.mutate(s.id)}>
                        Pause
                      </Button>
                    )}
                    {s.status === "paused" && (
                      <Button variant="secondary" size="xs" onClick={() => resume.mutate(s.id)}>
                        Resume
                      </Button>
                    )}
                    <Button variant="danger-outline" size="xs" onClick={() => setCancelling(s)}>
                      Cancel
                    </Button>
                  </div>
                )}
              </>
            )}
          />
        )}
      </Card>

      <CancelModal
        sub={cancelling}
        adminView
        onClose={() => setCancelling(null)}
        onDone={(atEnd, reason) => cancel.mutate({ atEnd, reason })}
        pending={cancel.isPending}
      />

      <Modal open={creating} title="Create Subscription" onClose={() => setCreating(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (newSub.customer_id && newSub.plan_id) create.mutate();
          }}
        >
          <Select
            label="Customer"
            required
            placeholder="Select a customer…"
            value={newSub.customer_id}
            onChange={(e) => setNewSub({ ...newSub, customer_id: e.target.value })}
            options={(customers.data?.items || []).map((c) => ({
              value: String(c.id),
              label: `${c.full_name} (${c.company_name || c.email})`,
            }))}
          />
          <Select
            label="Plan"
            required
            placeholder="Select a plan…"
            value={newSub.plan_id}
            onChange={(e) => setNewSub({ ...newSub, plan_id: e.target.value })}
            options={(plans.data || [])
              .filter((p) => p.is_active)
              .map((p) => ({
                value: String(p.id),
                label: `${p.name} — $${p.price} / ${p.billing_period}`,
              }))}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create subscription
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function CustomerSubscriptions() {
  const qc = useQueryClient();
  const plans = useQuery({ queryKey: ["plans"], queryFn: planApi.list });
  const { data = [], isLoading, error } = useQuery({ queryKey: ["my-subs"], queryFn: subApi.mine });
  const [changing, setChanging] = useState(null);
  const [newPlan, setNewPlan] = useState("");
  const [cancelling, setCancelling] = useState(null);

  const preview = useQuery({
    queryKey: ["proration-preview", changing?.id, newPlan],
    queryFn: () => subApi.previewChangePlan(changing.id, Number(newPlan)),
    enabled: !!changing && !!newPlan,
  });

  const done = (msg) => () => {
    toast.success(msg);
    qc.invalidateQueries();
    setChanging(null);
    setCancelling(null);
  };
  const fail = (e) => toast.error(errorMessage(e));

  const pause = useMutation({ mutationFn: subApi.pause, onSuccess: done("Subscription paused"), onError: fail });
  const resume = useMutation({ mutationFn: subApi.resume, onSuccess: done("Subscription resumed"), onError: fail });
  const change = useMutation({
    mutationFn: () => subApi.changePlan(changing.id, Number(newPlan)),
    onSuccess: done("Plan changed successfully."),
    onError: fail,
  });
  const cancel = useMutation({
    mutationFn: ({ atEnd, reason }) => subApi.cancel(cancelling.id, atEnd, reason),
    onSuccess: done("Cancellation recorded"),
    onError: fail,
  });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const options = (plans.data || []).filter((p) => p.is_active && p.id !== changing?.plan_id);

  return (
    <div className="space-y-6">
      <PageHeader title="My Subscription" subtitle="Manage your active plan, billing cycle, and proration.">
        <Link to="/plans">
          <Button size="sm">Browse Plans</Button>
        </Link>
      </PageHeader>

      {data.length === 0 ? (
        <Card>
          <EmptyState
            title="No active subscription"
            text="Choose a plan to start billing and unlock support."
            action={
              <Link to="/plans">
                <Button size="sm">View Plans</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {data.map((s) => (
            <Card key={s.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg font-semibold text-[#0F172A]">{s.plan_name}</span>
                    <StatusBadge value={s.status} />
                  </div>
                  <div className="text-sm text-[#0F172A] font-medium">
                    <Money value={s.plan_price} />{" "}
                    <span className="text-[#64748B] font-normal">/ {s.billing_period}</span>
                  </div>
                  <div className="text-xs text-[#64748B]">
                    Current period: {formatDate(s.current_period_start)} – {formatDate(s.current_period_end)}
                    {s.next_billing_date && s.status !== "cancelled" && (
                      <> · Next billing {formatDate(s.next_billing_date)}</>
                    )}
                  </div>
                  {s.cancel_at_period_end && s.status !== "cancelled" && (
                    <div className="inline-block rounded-md bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#B45309]">
                      Scheduled to end on {formatDate(s.current_period_end)}
                    </div>
                  )}
                </div>

                {s.status !== "cancelled" && (
                  <div className="flex flex-wrap gap-2">
                    {s.status === "active" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setChanging(s);
                          setNewPlan("");
                        }}
                      >
                        Change plan
                      </Button>
                    )}
                    {s.status === "paused" ? (
                      <Button variant="secondary" size="sm" loading={resume.isPending} onClick={() => resume.mutate(s.id)}>
                        Resume
                      </Button>
                    ) : (
                      s.status === "active" && (
                        <Button variant="secondary" size="sm" loading={pause.isPending} onClick={() => pause.mutate(s.id)}>
                          Pause
                        </Button>
                      )
                    )}
                    {!(s.cancel_at_period_end && s.status === "active") && (
                      <Button variant="danger-outline" size="sm" onClick={() => setCancelling(s)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!changing} title="Change Subscription Plan" onClose={() => setChanging(null)}>
        <div className="space-y-4">
          <Select
            label="New Plan"
            placeholder="Select a plan…"
            value={newPlan}
            onChange={(e) => setNewPlan(e.target.value)}
            options={options.map((p) => ({
              value: String(p.id),
              label: `${p.name} — $${p.price} / ${p.billing_period}`,
            }))}
          />

          {newPlan && preview.isLoading && (
            <div className="text-xs text-[#64748B]">Calculating proration preview…</div>
          )}
          {newPlan && preview.data && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm space-y-2">
              <div className="font-semibold text-[#0F172A]">
                Proration Preview ({preview.data.remaining_days}/{preview.data.period_days} days remaining)
              </div>
              <div className="flex justify-between text-xs text-[#64748B]">
                <span>Unused credit ({preview.data.current_plan_name})</span>
                <span>-<Money value={preview.data.credit} /></span>
              </div>
              <div className="flex justify-between text-xs text-[#64748B]">
                <span>Prorated charge ({preview.data.new_plan_name})</span>
                <span><Money value={preview.data.charge} /></span>
              </div>
              <div className="flex justify-between text-xs text-[#64748B]">
                <span>Tax ({preview.data.tax_percent}%)</span>
                <span><Money value={preview.data.tax_amount} /></span>
              </div>
              <div className="flex justify-between font-bold text-[#0F172A] border-t border-[#E2E8F0] pt-2">
                <span>{Number(preview.data.total_due_today) >= 0 ? "Total due today" : "Credit applied"}</span>
                <Money value={preview.data.total_due_today} />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setChanging(null)}>
              Back
            </Button>
            <Button disabled={!newPlan} loading={change.isPending} onClick={() => change.mutate()}>
              Confirm plan change
            </Button>
          </div>
        </div>
      </Modal>

      <CancelModal
        sub={cancelling}
        onClose={() => setCancelling(null)}
        onDone={(atEnd, reason) => cancel.mutate({ atEnd, reason })}
        onPauseInstead={(id) => pause.mutate(id)}
        pending={cancel.isPending || pause.isPending}
      />
    </div>
  );
}

export default function Subscriptions() {
  const { user } = useAuth();
  if (user?.role === ROLE.CUSTOMER) return <CustomerSubscriptions />;
  return <StaffSubscriptions canManage={user?.role === ROLE.ORG_ADMIN} />;
}
