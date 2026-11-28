import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, Edit3, Mail, Phone, Plus, UserCheck, Users } from "lucide-react";
import toast from "react-hot-toast";
import { customerApi } from "../../api";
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
} from "../../components/ui";
import { useDebounce } from "../../hooks/useDebounce";
import { errorMessage, formatDate } from "../../utils/format";

export function CustomerList() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isAdmin = user?.role === ROLE.ORG_ADMIN;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", company_name: "" });
  const debouncedSearch = useDebounce(search, 250);
  const pageSize = 10;

  const params = { page, page_size: pageSize, ...(debouncedSearch ? { search: debouncedSearch } : {}) };
  const { data, isLoading, error } = useQuery({
    queryKey: ["customers", params],
    queryFn: () => customerApi.list(params),
  });

  const create = useMutation({
    mutationFn: () => customerApi.create(form),
    onSuccess: () => {
      toast.success("Customer created");
      setCreating(false);
      setForm({ full_name: "", email: "", phone: "", company_name: "" });
      qc.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const items = useMemo(() => {
    const list = data?.items || [];
    if (statusFilter === "active") return list.filter((c) => c.is_active);
    if (statusFilter === "inactive") return list.filter((c) => !c.is_active);
    return list;
  }, [data, statusFilter]);

  const activeCount = (data?.items || []).filter((c) => c.is_active).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        subtitle="View customer accounts, subscription tiers, MRR contribution, and billing health."
      >
        {isAdmin && (
          <Button size="sm" onClick={() => setCreating(true)} leftIcon={<Plus className="size-4" />}>
            Add customer
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Customers" value={data?.total ?? 0} icon={<Users className="size-5" />} />
        <StatCard title="Active Accounts" value={activeCount} icon={<UserCheck className="size-5" />} tone="success" />
        <StatCard title="Organizations" value={items.filter((c) => c.company_name).length} icon={<Building2 className="size-5" />} tone="neutral" />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
          <div className="w-full sm:max-w-xs">
            <SearchBar
              size="sm"
              value={search}
              onChange={(v) => {
                setPage(1);
                setSearch(v);
              }}
              placeholder="Search name, email, or company…"
            />
          </div>
          <Select
            size="sm"
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All accounts"
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Deactivated" },
            ]}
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
              caption="Customer directory"
              data={items}
              emptyState={<EmptyState title="No customers found" text="Try a different search query or add a new customer." />}
              columns={[
                {
                  key: "full_name",
                  label: "Customer",
                  sortable: true,
                  render: (c) => (
                    <div>
                      <Link className="font-semibold text-[#2563EB] hover:underline" to={`/customers/${c.id}`}>
                        {c.full_name}
                      </Link>
                      <div className="text-xs text-[#64748B]">{c.email}</div>
                    </div>
                  ),
                },
                { key: "company_name", label: "Company", sortable: true, render: (c) => c.company_name || "—" },
                { key: "plan_name", label: "Plan", sortable: true, render: (c) => c.plan_name || "—" },
                { key: "mrr", label: "MRR", type: "money", sortable: true, align: "right", render: (c) => <Money value={c.mrr || "0.00"} className="font-medium" /> },
                { key: "is_active", label: "Status", render: (c) => <StatusBadge value={c.is_active ? "active" : "cancelled"} label={c.is_active ? "Active" : "Inactive"} /> },
                { key: "created_at", label: "Joined", type: "date", sortable: true, render: (c) => formatDate(c.created_at) },
              ]}
              renderMobileCard={(c) => (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <Link className="font-semibold text-[#2563EB]" to={`/customers/${c.id}`}>
                      {c.full_name}
                    </Link>
                    <StatusBadge value={c.is_active ? "active" : "cancelled"} label={c.is_active ? "Active" : "Inactive"} />
                  </div>
                  <div className="text-xs text-[#64748B] break-all">{c.email}</div>
                  <div className="text-xs text-[#64748B]">
                    {c.company_name || "No company"} · Joined {formatDate(c.created_at)}
                  </div>
                </>
              )}
            />
            <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
          </>
        )}
      </Card>

      <Modal open={creating} title="Add Customer" onClose={() => setCreating(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <Input
            label="Full Name"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Company"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create Customer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const isAdmin = user?.role === ROLE.ORG_ADMIN;

  const { data: c, isLoading, error } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => customerApi.get(id),
  });

  const [editing, setEditing] = useState(false);
  const [f, setF] = useState({ full_name: "", phone: "", company_name: "" });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["customer", id] });
    qc.invalidateQueries({ queryKey: ["customers"] });
  };

  const save = useMutation({
    mutationFn: () =>
      customerApi.update(id, {
        full_name: f.full_name,
        phone: f.phone || null,
        company_name: f.company_name || null,
      }),
    onSuccess: () => {
      toast.success("Customer updated");
      setEditing(false);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggle = useMutation({
    mutationFn: () => customerApi.update(id, { is_active: !c.is_active }),
    onSuccess: () => {
      toast.success("Customer login status updated");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const startEdit = () => {
    setF({ full_name: c.full_name, phone: c.phone || "", company_name: c.company_name || "" });
    setEditing(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader title={c.full_name} subtitle={c.company_name || c.email}>
        <Link to="/customers">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
            Back
          </Button>
        </Link>
        {isAdmin && (
          <>
            <Button size="sm" onClick={startEdit} leftIcon={<Edit3 className="size-4" />}>
              Edit
            </Button>
            <Button variant="secondary" size="sm" loading={toggle.isPending} onClick={() => toggle.mutate()}>
              {c.is_active ? "Deactivate login" : "Activate login"}
            </Button>
          </>
        )}
      </PageHeader>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Mail className="size-4 text-[#64748B] mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#64748B]">Email</div>
              <div className="font-medium text-[#0F172A] break-all">{c.email}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="size-4 text-[#64748B] mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#64748B]">Phone</div>
              <div className="font-medium text-[#0F172A]">{c.phone || "—"}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Building2 className="size-4 text-[#64748B] mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#64748B]">Company</div>
              <div className="font-medium text-[#0F172A]">{c.company_name || "—"}</div>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] mb-1">Account Status</div>
            <StatusBadge value={c.is_active ? "active" : "cancelled"} label={c.is_active ? "Active" : "Inactive"} />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Subscriptions">
          {c.subscriptions.length === 0 ? (
            <EmptyState title="No subscriptions" />
          ) : (
            <ul className="divide-y divide-[#E2E8F0] text-sm">
              {c.subscriptions.map((s) => (
                <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-[#0F172A]">{s.plan_name}</div>
                    <div className="text-xs text-[#64748B]">
                      Renews {formatDate(s.next_billing_date || s.current_period_end)}
                    </div>
                  </div>
                  <StatusBadge value={s.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Invoices">
          {c.invoices.length === 0 ? (
            <EmptyState title="No invoices" />
          ) : (
            <ul className="divide-y divide-[#E2E8F0] text-sm">
              {c.invoices.map((i) => (
                <li key={i.id} className="py-2.5 flex items-center justify-between gap-2">
                  <Link className="font-medium text-[#2563EB] hover:underline" to={`/invoices/${i.id}`}>
                    {i.invoice_number} · {formatDate(i.issued_at)}
                  </Link>
                  <div className="flex items-center gap-2">
                    <Money value={i.total} className="font-medium" />
                    <StatusBadge value={i.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Payments">
          {c.payments.length === 0 ? (
            <EmptyState title="No payments" />
          ) : (
            <ul className="divide-y divide-[#E2E8F0] text-sm">
              {c.payments.map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-[#0F172A]">{formatDate(p.created_at)}</div>
                    {p.failure_reason && <div className="text-xs text-[#DC2626]">{p.failure_reason}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Money value={p.amount} className="font-medium" />
                    <StatusBadge value={p.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Support Tickets">
          {c.tickets.length === 0 ? (
            <EmptyState title="No support tickets" />
          ) : (
            <ul className="divide-y divide-[#E2E8F0] text-sm">
              {c.tickets.map((t) => (
                <li key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                  <Link className="font-medium text-[#2563EB] hover:underline truncate" to={`/tickets/${t.id}`}>
                    #{t.id} {t.subject}
                  </Link>
                  <StatusBadge value={t.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal open={editing} title="Edit Customer" onClose={() => setEditing(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <Input
            label="Full Name"
            required
            value={f.full_name}
            onChange={(e) => setF({ ...f, full_name: e.target.value })}
          />
          <Input
            label="Phone"
            maxLength={30}
            value={f.phone}
            onChange={(e) => setF({ ...f, phone: e.target.value })}
          />
          <Input
            label="Company"
            maxLength={150}
            value={f.company_name}
            onChange={(e) => setF({ ...f, company_name: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={save.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
