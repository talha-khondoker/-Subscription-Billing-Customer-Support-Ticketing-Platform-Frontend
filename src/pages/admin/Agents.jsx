import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Shield, UserCheck, Users } from "lucide-react";
import toast from "react-hot-toast";
import { userApi } from "../../api";
import { ROLE_LABEL } from "../../constants/enums";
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
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
} from "../../components/ui";
import { errorMessage, formatDateTime } from "../../utils/format";

const EMPTY = { full_name: "", email: "", password: "", role: "agent", department: "Support" };

export default function UsersPage() {
  const qc = useQueryClient();
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["team-users"],
    queryFn: userApi.listAll,
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const create = useMutation({
    mutationFn: () => userApi.createAgent(form),
    onSuccess: () => {
      toast.success("Team member added");
      setOpen(false);
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ["team-users"] });
      qc.invalidateQueries({ queryKey: ["agents"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggle = useMutation({
    mutationFn: (u) => userApi.update(u.id, { is_active: !u.is_active }),
    onSuccess: () => {
      toast.success("User status updated");
      qc.invalidateQueries({ queryKey: ["team-users"] });
      qc.invalidateQueries({ queryKey: ["agents"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const filtered = useMemo(() => {
    return data.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          u.full_name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.department || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, search, roleFilter]);

  const activeCount = data.filter((u) => u.is_active).length;
  const adminCount = data.filter((u) => u.role === "org_admin").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage team members, support agents, role permissions, and account access."
      >
        <Button size="sm" onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" />}>
          Invite Team Member
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Team Members" value={data.length} icon={<Users className="size-5" />} />
        <StatCard title="Active Seats" value={activeCount} icon={<UserCheck className="size-5" />} tone="success" />
        <StatCard title="Org Admins" value={adminCount} icon={<Shield className="size-5" />} tone="primary" />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
          <div className="w-full sm:max-w-xs">
            <SearchBar
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder="Search name, email, or department…"
            />
          </div>
          <Select
            size="sm"
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            placeholder="All roles"
            options={[
              { value: "org_admin", label: "Org Admin" },
              { value: "agent", label: "Support Agent" },
            ]}
            wrapperClassName="w-full sm:w-44"
          />
        </div>

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorBox error={error} />
        ) : (
          <DataTable
            caption="Team users"
            data={filtered}
            emptyState={<EmptyState title="No team members found" text="Invite an agent or admin to collaborate." />}
            columns={[
              {
                key: "full_name",
                label: "User",
                sortable: true,
                render: (u) => (
                  <div>
                    <div className="font-semibold text-[#0F172A]">{u.full_name}</div>
                    <div className="text-xs text-[#64748B]">{u.email}</div>
                  </div>
                ),
              },
              {
                key: "role",
                label: "Role",
                sortable: true,
                render: (u) => <StatusBadge value={u.role || "agent"} label={ROLE_LABEL[u.role] || "Support Agent"} />,
              },
              { key: "department", label: "Department", sortable: true, render: (u) => u.department || "Support" },
              {
                key: "is_active",
                label: "Status",
                render: (u) => <StatusBadge value={u.is_active ? "active" : "cancelled"} label={u.is_active ? "Active" : "Inactive"} />,
              },
              {
                key: "last_active",
                label: "Last Active",
                type: "date",
                sortable: true,
                render: (u) => <span className="text-xs text-[#64748B]">{u.last_active ? formatDateTime(u.last_active) : "Recently"}</span>,
              },
              {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (u) => (
                  <Button variant="secondary" size="xs" onClick={() => toggle.mutate(u)}>
                    {u.is_active ? "Deactivate" : "Activate"}
                  </Button>
                ),
              },
            ]}
            renderMobileCard={(u) => (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0F172A]">{u.full_name}</span>
                  <StatusBadge value={u.is_active ? "active" : "cancelled"} label={u.is_active ? "Active" : "Inactive"} />
                </div>
                <div className="text-xs text-[#64748B] break-all">{u.email}</div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <StatusBadge value={u.role || "agent"} label={ROLE_LABEL[u.role] || "Support Agent"} />
                  <Button variant="secondary" size="xs" onClick={() => toggle.mutate(u)}>
                    {u.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </>
            )}
          />
        )}
      </Card>

      <Modal open={open} title="Invite Team Member" onClose={() => setOpen(false)}>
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
            <Select
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              options={[
                { value: "agent", label: "Support Agent" },
                { value: "org_admin", label: "Org Admin" },
              ]}
            />
            <Input
              label="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </div>
          <Input
            label="Temporary Password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            hint="8–72 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
