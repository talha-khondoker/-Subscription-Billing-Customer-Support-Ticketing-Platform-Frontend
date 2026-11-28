import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { slaApi } from "../../api";
import { TICKET_PRIORITIES } from "../../constants/enums";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorBox,
  Input,
  Loading,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
} from "../../components/ui";
import { errorMessage, humanize } from "../../utils/format";

const EMPTY = { name: "", priority: "medium", first_response_minutes: 60, resolution_minutes: 1440 };
const mins = (m) => (m >= 1440 && m % 1440 === 0 ? `${m / 1440}d` : m >= 60 && m % 60 === 0 ? `${m / 60}h` : `${m}m`);

export default function SlaPolicies() {
  const qc = useQueryClient();
  const { data = [], isLoading, error } = useQuery({ queryKey: ["sla"], queryFn: slaApi.list });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const openForm = (p) => {
    setEditing(p);
    setForm(
      p === "new"
        ? EMPTY
        : {
            name: p.name,
            priority: p.priority,
            first_response_minutes: p.first_response_minutes,
            resolution_minutes: p.resolution_minutes,
          }
    );
  };

  const save = useMutation({
    mutationFn: () => {
      if (Number(form.resolution_minutes) < Number(form.first_response_minutes)) {
        return Promise.reject(new Error("Resolution time must be at least the first-response time"));
      }
      const body = {
        ...form,
        first_response_minutes: Number(form.first_response_minutes),
        resolution_minutes: Number(form.resolution_minutes),
      };
      if (editing === "new") return slaApi.create(body);
      const { priority, ...rest } = body;
      return slaApi.update(editing.id, rest);
    },
    onSuccess: () => {
      toast.success("SLA policy saved");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["sla"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggle = useMutation({
    mutationFn: (p) => slaApi.update(p.id, { is_active: !p.is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sla"] }),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="SLA Policies" subtitle="Define first-response and resolution targets by ticket priority.">
        <Button size="sm" onClick={() => openForm("new")} leftIcon={<Plus className="size-4" />}>
          New policy
        </Button>
      </PageHeader>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} />
      ) : (
        <Card>
          <DataTable
            caption="SLA policies"
            data={data}
            emptyState={<EmptyState title="No SLA policies" text="Create an SLA target for incoming tickets." icon={<ShieldCheck className="size-5" />} />}
            columns={[
              { key: "name", label: "Policy Name", sortable: true, render: (p) => <span className="font-semibold">{p.name}</span> },
              { key: "priority", label: "Priority", sortable: true, render: (p) => <StatusBadge value={p.priority} /> },
              { key: "first_response_minutes", label: "First Response", type: "number", sortable: true, render: (p) => mins(p.first_response_minutes) },
              { key: "resolution_minutes", label: "Resolution", type: "number", sortable: true, render: (p) => mins(p.resolution_minutes) },
              { key: "is_active", label: "Status", render: (p) => <StatusBadge value={p.is_active ? "active" : "cancelled"} label={p.is_active ? "Active" : "Disabled"} /> },
              {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (p) => (
                  <div className="inline-flex gap-1.5">
                    <Button variant="secondary" size="xs" onClick={() => openForm(p)}>Edit</Button>
                    <Button variant="ghost" size="xs" onClick={() => toggle.mutate(p)}>{p.is_active ? "Disable" : "Enable"}</Button>
                  </div>
                ),
              },
            ]}
            renderMobileCard={(p) => (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <StatusBadge value={p.priority} />
                </div>
                <div className="text-xs text-[#64748B]">
                  1st Response: <b>{mins(p.first_response_minutes)}</b> · Resolution: <b>{mins(p.resolution_minutes)}</b>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <StatusBadge value={p.is_active ? "active" : "cancelled"} />
                  <div className="flex gap-1.5">
                    <Button variant="secondary" size="xs" onClick={() => openForm(p)}>Edit</Button>
                    <Button variant="ghost" size="xs" onClick={() => toggle.mutate(p)}>{p.is_active ? "Disable" : "Enable"}</Button>
                  </div>
                </div>
              </>
            )}
          />
        </Card>
      )}

      <Modal open={!!editing} title={editing === "new" ? "New SLA Policy" : "Edit SLA Policy"} onClose={() => setEditing(null)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <Input
            label="Policy Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Select
            label="Priority"
            disabled={editing !== "new"}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            options={TICKET_PRIORITIES.map((p) => ({ value: p, label: humanize(p) }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="First Response (minutes)"
              type="number"
              min="1"
              max="43200"
              required
              value={form.first_response_minutes}
              onChange={(e) => setForm({ ...form, first_response_minutes: e.target.value })}
            />
            <Input
              label="Resolution (minutes)"
              type="number"
              min="1"
              max="525600"
              required
              value={form.resolution_minutes}
              onChange={(e) => setForm({ ...form, resolution_minutes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" loading={save.isPending}>Save Policy</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
