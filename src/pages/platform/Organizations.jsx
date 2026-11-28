import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { orgApi } from "../../api";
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
  StatusBadge,
} from "../../components/ui";
import { errorMessage } from "../../utils/format";

const EMPTY = { name: "", admin_full_name: "", admin_email: "", admin_password: "" };

export default function Organizations() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [renaming, setRenaming] = useState(null);
  const [newName, setNewName] = useState("");
  const pageSize = 10;

  const { data, isLoading, error } = useQuery({
    queryKey: ["orgs", page],
    queryFn: () => orgApi.list({ page, page_size: pageSize }),
  });

  const create = useMutation({
    mutationFn: () => orgApi.create(form),
    onSuccess: () => {
      toast.success("Organization created");
      setOpen(false);
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggle = useMutation({
    mutationFn: (o) => orgApi.update(o.id, { status: o.status === "active" ? "disabled" : "active" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orgs"] }),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const rename = useMutation({
    mutationFn: () => orgApi.update(renaming.id, { name: newName }),
    onSuccess: () => {
      toast.success("Organization renamed");
      setRenaming(null);
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Organizations" subtitle="Manage tenant workspaces across the platform.">
        <Button size="sm" onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" />}>
          New organization
        </Button>
      </PageHeader>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} />
      ) : (
        <Card>
          <DataTable
            caption="Organizations"
            data={data.items}
            emptyState={<EmptyState title="No organizations" icon={<Building2 className="size-5" />} />}
            columns={[
              { key: "id", label: "ID", type: "number", sortable: true, render: (o) => `#${o.id}` },
              { key: "name", label: "Name", sortable: true, render: (o) => <span className="font-semibold">{o.name}</span> },
              { key: "status", label: "Status", sortable: true, render: (o) => <StatusBadge value={o.status} /> },
              {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (o) => (
                  <div className="inline-flex gap-1.5">
                    <Button variant="secondary" size="xs" onClick={() => { setRenaming(o); setNewName(o.name); }}>
                      Rename
                    </Button>
                    <Button variant="ghost" size="xs" onClick={() => toggle.mutate(o)}>
                      {o.status === "active" ? "Disable" : "Enable"}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={page} pageSize={pageSize} total={data.total} onChange={setPage} />
        </Card>
      )}

      <Modal open={!!renaming} title="Rename Organization" onClose={() => setRenaming(null)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            rename.mutate();
          }}
        >
          <Input
            label="Organization Name"
            required
            minLength={2}
            maxLength={150}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setRenaming(null)}>Cancel</Button>
            <Button type="submit" loading={rename.isPending}>Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={open} title="New Organization" onClose={() => setOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <Input label="Organization Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Admin Full Name" required value={form.admin_full_name} onChange={(e) => setForm({ ...form, admin_full_name: e.target.value })} />
          <Input label="Admin Email" type="email" required value={form.admin_email} onChange={(e) => setForm({ ...form, admin_email: e.target.value })} />
          <Input label="Admin Password" type="password" required minLength={8} maxLength={72} value={form.admin_password} onChange={(e) => setForm({ ...form, admin_password: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={create.isPending}>Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
