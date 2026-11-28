import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Download, DollarSign, ShieldCheck, TrendingUp, Users } from "lucide-react";
import toast from "react-hot-toast";
import { dashboardApi } from "../../api";
import {
  Button,
  Card,
  DataTable,
  DateRangePicker,
  ErrorBox,
  Loading,
  Money,
  PageHeader,
  StatCard,
  StatusBadge,
} from "../../components/ui";
import { BreakdownBars, RevenueBarChart } from "../../components/charts/SimpleCharts";
import { formatDate } from "../../utils/format";

export default function Reports() {
  const [days, setDays] = useState(30);
  const [range, setRange] = useState({ startDate: "", endDate: "" });

  const { data, isLoading, error } = useQuery({
    queryKey: ["reports", days],
    queryFn: () => dashboardApi.reports(days),
  });

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["Month", "Revenue", "MRR", "New Subscriptions", "Churned"],
      ...data.revenueSeries.map((r) => [r.month, r.revenue, r.mrr, r.newSubs, r.churned]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subflow-analytics-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics report exported to CSV");
  };

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const planColors = ["#2563EB", "#16A34A", "#D97706", "#64748B"];
  const planBars = data.planBreakdown.map((p, idx) => ({
    label: p.name,
    value: Math.round(p.mrr),
    displayValue: `$${Math.round(p.mrr).toLocaleString()} (${p.subscribers} subs)`,
    color: planColors[idx % planColors.length],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Track net revenue retention, churn, plan mix, and support SLA benchmarks."
      >
        <DateRangePicker
          presetDays={days}
          onPresetChange={setDays}
          startDate={range.startDate}
          endDate={range.endDate}
          onRangeChange={setRange}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={exportCsv}
          leftIcon={<Download className="size-4" />}
        >
          Export CSV
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Net Revenue Retention"
          value={data.kpis.netRevenueRetention}
          trend="+2.4%"
          subtitle="Expansion vs churn"
          icon={<TrendingUp className="size-5" />}
          tone="success"
        />
        <StatCard
          title="ARPU"
          value={data.kpis.avgRevenuePerUser}
          trend="+4.1%"
          subtitle={`LTV ${data.kpis.ltv}`}
          icon={<DollarSign className="size-5" />}
          tone="primary"
        />
        <StatCard
          title="Gross Monthly Churn"
          value={data.kpis.grossChurn}
          trend="-0.3%"
          subtitle="Below 2.0% target"
          icon={<Users className="size-5" />}
          tone="warning"
        />
        <StatCard
          title="CSAT & Response"
          value={data.kpis.csatScore}
          subtitle={`Avg 1st response: ${data.kpis.avgFirstResponse}`}
          icon={<ShieldCheck className="size-5" />}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          className="lg:col-span-2"
          title="Revenue & MRR Growth"
          subtitle="Monthly recurring revenue trajectory"
        >
          <RevenueBarChart data={data.revenueSeries} height={240} />
        </Card>

        <Card title="MRR by Plan Tier" subtitle="Revenue contribution per pricing plan">
          <BreakdownBars items={planBars} />
        </Card>
      </div>

      <Card title="Top Customers by Monthly Value" subtitle="Highest-value active accounts">
        <DataTable
          caption="Top customers by MRR"
          data={data.topCustomers}
          columns={[
            {
              key: "full_name",
              label: "Customer",
              sortable: true,
              render: (c) => (
                <div>
                  <Link to={`/customers/${c.id}`} className="font-medium text-[#2563EB] hover:underline">
                    {c.full_name}
                  </Link>
                  <div className="text-xs text-[#64748B]">{c.company_name}</div>
                </div>
              ),
            },
            { key: "plan_name", label: "Plan", sortable: true },
            { key: "status", label: "Status", render: (c) => <StatusBadge value={c.is_active ? "active" : "cancelled"} /> },
            { key: "created_at", label: "Joined", type: "date", sortable: true, render: (c) => formatDate(c.created_at) },
            { key: "mrr", label: "MRR", type: "money", sortable: true, align: "right", render: (c) => <Money value={c.mrr} className="font-semibold" /> },
          ]}
          renderMobileCard={(c) => (
            <>
              <div className="flex items-center justify-between gap-2">
                <Link to={`/customers/${c.id}`} className="font-semibold text-[#2563EB]">
                  {c.full_name}
                </Link>
                <Money value={c.mrr} className="font-bold text-sm" />
              </div>
              <div className="text-xs text-[#64748B]">{c.company_name} · {c.plan_name}</div>
            </>
          )}
        />
      </Card>
    </div>
  );
}
