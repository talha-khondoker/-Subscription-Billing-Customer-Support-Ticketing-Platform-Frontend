import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Clock, LifeBuoy, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { ticketApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE, TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from "../../constants/enums";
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
  Pagination,
  SearchBar,
  Select,
  SlaTimer,
  StatCard,
  StatusBadge,
  Textarea,
} from "../../components/ui";
import { useDebounce } from "../../hooks/useDebounce";
import { errorMessage, formatDate, humanize } from "../../utils/format";

export function TicketList() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [newForm, setNewForm] = useState({ subject: "", description: "", category: "general", priority: "medium" });
  const [f, setF] = useState({
    status: searchParams.get("status") || "",
    priority: searchParams.get("priority") || "",
    category: searchParams.get("category") || "",
    search: searchParams.get("search") || "",
  });

  const debouncedSearch = useDebounce(f.search, 250);
  const queryFilters = { ...f, search: debouncedSearch };
  const params = {
    page,
    page_size: 10,
    ...Object.fromEntries(Object.entries(queryFilters).filter(([, v]) => v)),
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["tickets", params],
    queryFn: () => ticketApi.list(params),
  });

  const createTicket = useMutation({
    mutationFn: () => ticketApi.create(newForm),
    onSuccess: () => {
      toast.success("Support ticket created");
      setCreateOpen(false);
      setNewForm({ subject: "", description: "", category: "general", priority: "medium" });
      qc.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const updateFilter = (k, val) => {
    setPage(1);
    const next = { ...f, [k]: val };
    setF(next);
    const urlNext = Object.fromEntries(Object.entries(next).filter(([, v]) => v));
    setSearchParams(urlNext, { replace: true });
  };

  const staff = user?.role !== ROLE.CUSTOMER;
  const items = data?.items || [];
  const openCount = items.filter((t) => ["open", "in_progress"].includes(t.status)).length;
  const escalatedCount = items.filter((t) => t.status === "escalated").length;
  const resolvedCount = items.filter((t) => t.status === "resolved").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Ticket Management"
        subtitle="Manage customer requests, SLA timers, escalations, and agent assignments."
      >
        {user?.role === ROLE.CUSTOMER ? (
          <Link to="/tickets/new">
            <Button size="sm" leftIcon={<Plus className="size-4" />}>
              New ticket
            </Button>
          </Link>
        ) : (
          <Button size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus className="size-4" />}>
            New ticket
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Active Queue" value={openCount} icon={<Clock className="size-5" />} tone="primary" />
        <StatCard title="Escalated" value={escalatedCount} icon={<AlertCircle className="size-5" />} tone={escalatedCount ? "danger" : "neutral"} />
        <StatCard title="Resolved" value={resolvedCount} icon={<CheckCircle2 className="size-5" />} tone="success" />
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 mb-4">
          <div className="w-full lg:w-64">
            <SearchBar
              size="sm"
              value={f.search}
              onChange={(v) => updateFilter("search", v)}
              placeholder="Search subject or ticket #…"
            />
          </div>
          <Select
            size="sm"
            aria-label="Filter by status"
            value={f.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            placeholder="All statuses"
            options={TICKET_STATUSES.map((o) => ({ value: o, label: humanize(o) }))}
            wrapperClassName="w-full sm:w-40"
          />
          <Select
            size="sm"
            aria-label="Filter by priority"
            value={f.priority}
            onChange={(e) => updateFilter("priority", e.target.value)}
            placeholder="All priorities"
            options={TICKET_PRIORITIES.map((o) => ({ value: o, label: humanize(o) }))}
            wrapperClassName="w-full sm:w-40"
          />
          <Select
            size="sm"
            aria-label="Filter by category"
            value={f.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            placeholder="All categories"
            options={TICKET_CATEGORIES.map((o) => ({ value: o, label: humanize(o) }))}
            wrapperClassName="w-full sm:w-40"
          />
        </div>

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorBox error={error} />
        ) : (
          <>
            <DataTable
              caption="Support tickets"
              data={items}
              emptyState={<EmptyState title="No tickets found" text="No support tickets match the selected filters." icon={<LifeBuoy className="size-5" />} />}
              columns={[
                {
                  key: "id",
                  label: "ID",
                  type: "number",
                  sortable: true,
                  render: (t) => (
                    <Link className="font-mono text-xs font-semibold text-[#64748B] hover:text-[#2563EB]" to={`/tickets/${t.id}`}>
                      #{t.id}
                    </Link>
                  ),
                },
                {
                  key: "subject",
                  label: "Subject",
                  sortable: true,
                  render: (t) => (
                    <div className="min-w-0 max-w-md">
                      <Link className="font-medium text-[#2563EB] hover:underline block truncate" to={`/tickets/${t.id}`}>
                        {t.subject}
                      </Link>
                      <div className="text-xs text-[#64748B]">{humanize(t.category)}</div>
                    </div>
                  ),
                },
                ...(staff
                  ? [{ key: "customer_name", label: "Customer", sortable: true, render: (t) => t.customer_name }]
                  : []),
                { key: "priority", label: "Priority", sortable: true, render: (t) => <StatusBadge value={t.priority} /> },
                { key: "status", label: "Status", sortable: true, render: (t) => <StatusBadge value={t.status} /> },
                ...(staff
                  ? [
                      {
                        key: "assigned_agent_name",
                        label: "Assignee",
                        sortable: true,
                        render: (t) => t.assigned_agent_name || <span className="text-xs text-[#94A3B8]">Unassigned</span>,
                      },
                    ]
                  : []),
                {
                  key: "resolution_remaining_seconds",
                  label: "SLA",
                  render: (t) =>
                    t.resolved_at ? (
                      <StatusBadge value="resolved" />
                    ) : (
                      <SlaTimer seconds={t.resolution_remaining_seconds} breached={t.resolution_breached} />
                    ),
                },
                { key: "created_at", label: "Created", type: "date", sortable: true, render: (t) => formatDate(t.created_at) },
              ]}
              renderMobileCard={(t) => (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <Link className="font-semibold text-[#2563EB] leading-snug" to={`/tickets/${t.id}`}>
                      #{t.id} {t.subject}
                    </Link>
                    <StatusBadge value={t.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <StatusBadge value={t.priority} />
                    <span>{humanize(t.category)}</span>
                    {staff && <span>· {t.customer_name}</span>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                    {t.resolved_at ? (
                      <StatusBadge value="resolved" />
                    ) : (
                      <SlaTimer label="SLA" seconds={t.resolution_remaining_seconds} breached={t.resolution_breached} />
                    )}
                    <span className="text-[#64748B]">{formatDate(t.created_at)}</span>
                  </div>
                </>
              )}
            />
            <Pagination page={page} pageSize={10} total={data.total} onChange={setPage} />
          </>
        )}
      </Card>

      <Modal open={createOpen} title="Create Support Ticket" onClose={() => setCreateOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            createTicket.mutate();
          }}
        >
          <Input
            label="Subject"
            required
            value={newForm.subject}
            onChange={(e) => setNewForm({ ...newForm, subject: e.target.value })}
            placeholder="Brief summary of the issue…"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Category"
              value={newForm.category}
              onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
              options={TICKET_CATEGORIES.map((c) => ({ value: c, label: humanize(c) }))}
            />
            <Select
              label="Priority"
              value={newForm.priority}
              onChange={(e) => setNewForm({ ...newForm, priority: e.target.value })}
              options={TICKET_PRIORITIES.map((p) => ({ value: p, label: humanize(p) }))}
            />
          </div>
          <Textarea
            label="Description"
            rows={4}
            required
            value={newForm.description}
            onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
            placeholder="Describe the context and steps to reproduce…"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createTicket.isPending}>
              Create Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function NewTicket() {
  const navigate = useNavigate();
  const [f, setF] = useState({ subject: "", description: "", category: "general", priority: "medium" });
  const create = useMutation({
    mutationFn: () => ticketApi.create(f),
    onSuccess: (t) => {
      toast.success("Ticket submitted");
      navigate(`/tickets/${t.id}`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="New Support Ticket" subtitle="Submit a request to our billing or technical support team." />
      <Card>
        <form
          className="max-w-xl space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <Input
            label="Subject"
            required
            value={f.subject}
            onChange={(e) => setF({ ...f, subject: e.target.value })}
            placeholder="How can we help?"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Category"
              value={f.category}
              onChange={(e) => setF({ ...f, category: e.target.value })}
              options={TICKET_CATEGORIES.map((c) => ({ value: c, label: humanize(c) }))}
            />
            <Select
              label="Priority"
              value={f.priority}
              onChange={(e) => setF({ ...f, priority: e.target.value })}
              options={TICKET_PRIORITIES.map((p) => ({ value: p, label: humanize(p) }))}
            />
          </div>
          <Textarea
            label="Description"
            rows={5}
            required
            value={f.description}
            onChange={(e) => setF({ ...f, description: e.target.value })}
            placeholder="Include invoice numbers, error messages, or relevant details…"
          />
          <div className="flex gap-2">
            <Link to="/tickets">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" loading={create.isPending}>
              Submit Ticket
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
