import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Edit3, LayoutGrid, List, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { planApi, subApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { BILLING_PERIODS, ROLE } from "../../constants/enums";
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
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from "../../components/ui";
import { errorMessage, humanize } from "../../utils/format";

const EMPTY = { name: "", description: "", price: "", billing_period: "monthly", tax_percent: "8" };

function PlanCardsGrid({ plans, isAdmin, canSubscribe, currentPlanIds, onEdit, onToggle, onSubscribe, subscribing }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {plans.map((p) => {
        const isCurrent = currentPlanIds?.has(p.id);
        const features = p.features || [
          "Automated recurring invoicing",
          "Customer portal & PDF receipts",
          "Support ticket SLA tracking",
        ];
        return (
          <div
            key={p.id}
            className={`card-surface flex flex-col justify-between rounded-xl border bg-white p-6 shadow-xs transition-all ${
              p.popular ? "border-[#2563EB] ring-1 ring-[#2563EB]/20" : "border-[#E2E8F0]"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-bold text-[#0F172A]">{p.name}</h2>
                {p.popular ? (
                  <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                    Popular
                  </span>
                ) : (
                  isAdmin && <StatusBadge value={p.is_active ? "active" : "cancelled"} />
                )}
              </div>
              <p className="mt-2 text-xs text-[#64748B] leading-relaxed min-h-10">
                {p.description || "Flexible B2B subscription plan."}
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                  <Money value={p.price} />
                </span>
                <span className="text-xs font-medium text-[#64748B]">
                  / {p.billing_period === "yearly" ? "year" : "month"}
                </span>
              </div>
              {Number(p.tax_percent) > 0 && (
                <div className="mt-1 text-[11px] text-[#64748B]">+ {p.tax_percent}% applicable tax</div>
              )}

              <ul className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4">
                {features.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-[#0F172A]">
                    <Check className="size-3.5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
              {isAdmin ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => onEdit(p)}
                    leftIcon={<Edit3 className="size-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant={p.is_active ? "outline" : "primary"}
                    size="sm"
                    onClick={() => onToggle(p)}
                  >
                    {p.is_active ? "Archive" : "Activate"}
                  </Button>
                </div>
              ) : canSubscribe ? (
                isCurrent ? (
                  <Button variant="secondary" className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : (
                  <Button className="w-full" loading={subscribing} onClick={() => onSubscribe(p.id)}>
                    Subscribe to {p.name}
                  </Button>
                )
              ) : (
                <div className="text-xs text-[#64748B] text-center">
                  {p.subscribers_count ?? 0} active subscribers
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Plans() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLE.ORG_ADMIN;
  const canSubscribe = user?.role === ROLE.CUSTOMER;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [view, setView] = useState("cards");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const plans = useQuery({ queryKey: ["plans"], queryFn: planApi.list });
  const mine = useQuery({ queryKey: ["my-subs"], queryFn: subApi.mine, enabled: canSubscribe });

  const save = useMutation({
    mutationFn: () => {
      const body = {
        ...form,
        price: String(form.price),
        tax_percent: String(form.tax_percent || "0"),
        description: form.description || null,
      };
      return editing === "new" ? planApi.create(body) : planApi.update(editing.id, body);
    },
    onSuccess: () => {
      toast.success("Plan saved");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["plans"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggle = useMutation({
    mutationFn: (p) => planApi.setStatus(p.id, !p.is_active),
    onSuccess: () => {
      toast.success("Plan status updated");
      qc.invalidateQueries({ queryKey: ["plans"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const subscribe = useMutation({
    mutationFn: (id) => subApi.create(id),
    onSuccess: () => {
      toast.success("Subscribed successfully!");
      qc.invalidateQueries();
      navigate("/subscriptions");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const openForm = (plan) => {
    setEditing(plan);
    setForm(
      plan === "new"
        ? EMPTY
        : {
            name: plan.name,
            description: plan.description || "",
            price: plan.price,
            billing_period: plan.billing_period,
            tax_percent: plan.tax_percent,
          }
    );
  };

  if (plans.isLoading || (canSubscribe && mine.isLoading)) return <Loading />;
  if (plans.error) return <ErrorBox error={plans.error} />;

  const currentPlanIds = new Set(
    (canSubscribe ? mine.data || [] : [])
      .filter((s) => ["active", "paused", "past_due"].includes(s.status))
      .map((s) => s.plan_id)
  );

  const visiblePlans = (plans.data || []).filter((p) => {
    if (!isAdmin && !p.is_active) return false;
    if (periodFilter !== "all" && p.billing_period !== periodFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans & Pricing"
        subtitle={
          isAdmin
            ? "Configure subscription tiers, billing intervals, and tax rates."
            : "Compare transparent pricing tiers for your organization."
        }
      >
        <Tabs
          active={periodFilter}
          onChange={setPeriodFilter}
          tabs={[
            { value: "all", label: "All" },
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
        />
        {isAdmin && (
          <>
            <Tabs
              active={view}
              onChange={setView}
              tabs={[
                { value: "cards", label: "Cards", icon: <LayoutGrid className="size-3.5" /> },
                { value: "table", label: "Table", icon: <List className="size-3.5" /> },
              ]}
            />
            <Button size="sm" onClick={() => openForm("new")} leftIcon={<Plus className="size-4" />}>
              New plan
            </Button>
          </>
        )}
      </PageHeader>

      {visiblePlans.length === 0 ? (
        <Card>
          <EmptyState
            title="No plans found"
            text="Create a pricing tier or switch your billing period filter."
          />
        </Card>
      ) : view === "table" && isAdmin ? (
        <Card>
          <DataTable
            caption="Subscription plans"
            data={visiblePlans}
            columns={[
              {
                key: "name",
                label: "Plan",
                sortable: true,
                render: (p) => (
                  <div>
                    <div className="font-semibold text-[#0F172A]">{p.name}</div>
                    <div className="text-xs text-[#64748B] truncate max-w-xs">{p.description}</div>
                  </div>
                ),
              },
              { key: "price", label: "Price", type: "money", sortable: true, render: (p) => <Money value={p.price} className="font-medium" /> },
              { key: "billing_period", label: "Interval", sortable: true, render: (p) => humanize(p.billing_period) },
              { key: "tax_percent", label: "Tax %", type: "number", sortable: true, render: (p) => `${p.tax_percent}%` },
              { key: "is_active", label: "Status", render: (p) => <StatusBadge value={p.is_active ? "active" : "cancelled"} /> },
              {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (p) => (
                  <div className="inline-flex gap-1.5">
                    <Button variant="secondary" size="xs" onClick={() => openForm(p)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="xs" onClick={() => toggle.mutate(p)}>
                      {p.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      ) : (
        <PlanCardsGrid
          plans={visiblePlans}
          isAdmin={isAdmin}
          canSubscribe={canSubscribe}
          currentPlanIds={currentPlanIds}
          onEdit={openForm}
          onToggle={(p) => toggle.mutate(p)}
          onSubscribe={(id) => subscribe.mutate(id)}
          subscribing={subscribe.isPending}
        />
      )}

      <Modal
        open={!!editing}
        title={editing === "new" ? "Create Pricing Plan" : `Edit ${editing?.name || "Plan"}`}
        onClose={() => setEditing(null)}
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <Input
            label="Plan Name"
            required
            minLength={2}
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Growth"
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Briefly explain who this tier is built for…"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Price (USD)"
              type="number"
              step="0.01"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Tax %"
              type="number"
              step="0.01"
              min="0"
              value={form.tax_percent}
              onChange={(e) => setForm({ ...form, tax_percent: e.target.value })}
            />
          </div>
          <Select
            label="Billing Period"
            value={form.billing_period}
            onChange={(e) => setForm({ ...form, billing_period: e.target.value })}
            options={BILLING_PERIODS.map((b) => ({ value: b, label: humanize(b) }))}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={save.isPending}>
              Save Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
