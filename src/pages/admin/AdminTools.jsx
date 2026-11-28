import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Play } from "lucide-react";
import toast from "react-hot-toast";
import { adminToolsApi } from "../../api";
import { Button, Card, PageHeader } from "../../components/ui";
import { errorMessage } from "../../utils/format";

const JOBS = [
  ["Run Subscription Renewals", "Creates renewal invoices for due subscriptions and triggers gateway billing.", adminToolsApi.runRenewals],
  ["Run Payment Retries", "Retries failed payments whose scheduled backoff window has elapsed.", adminToolsApi.runRetries],
  ["Run SLA Compliance Check", "Flags breached tickets, escalates overdue items, and dispatches alerts.", adminToolsApi.runSlaCheck],
];

const MODES = [
  ["always_success", "Always Succeed"],
  ["always_fail", "Always Fail"],
  ["random", "Randomized"],
];

function JobCard({ label, desc, fn }) {
  const run = useMutation({
    mutationFn: fn,
    onSuccess: (r) => toast.success(`${label}: completed${r && typeof r === "object" ? ` (${JSON.stringify(r)})` : ""}`),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <Card title={label}>
      <p className="text-sm text-[#64748B] mb-4">{desc}</p>
      <Button size="sm" loading={run.isPending} onClick={() => run.mutate()} leftIcon={<Play className="size-3.5" />}>
        Run Job
      </Button>
    </Card>
  );
}

export default function AdminTools() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["mock-config"], queryFn: adminToolsApi.getMockConfig });
  const mode = data?.mode || "always_success";

  const save = useMutation({
    mutationFn: (m) => adminToolsApi.setMockConfig(m),
    onSuccess: (res) => {
      qc.setQueryData(["mock-config"], res);
      toast.success("Mock gateway behavior updated");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Demo & Scheduler Tools"
        subtitle="Trigger background billing/SLA jobs and control simulated gateway outcomes."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {JOBS.map(([l, d, f]) => (
          <JobCard key={l} label={l} desc={d} fn={f} />
        ))}
      </div>

      <Card
        title="Simulated Payment Gateway"
        subtitle="Control how payment attempts behave to demonstrate dunning and retry workflows."
      >
        <div className="inline-flex flex-wrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 gap-1">
          {MODES.map(([v, l]) => (
            <Button
              key={v}
              size="sm"
              variant={mode === v ? "primary" : "ghost"}
              disabled={save.isPending}
              onClick={() => save.mutate(v)}
            >
              {l}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
