import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Building2, Copy, KeyRound, Lock, ShieldCheck, User } from "lucide-react";
import toast from "react-hot-toast";
import { authApi, customerApi, orgApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE, ROLE_LABEL } from "../../constants/enums";
import { mockDb } from "../../data/mockStore";
import {
  Button,
  Card,
  ErrorBox,
  Input,
  Loading,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
} from "../../components/ui";
import { errorMessage, formatDate } from "../../utils/format";

function AccountTab() {
  const { user, refreshUser } = useAuth();
  const qc = useQueryClient();
  const isCustomer = user?.role === ROLE.CUSTOMER;
  const profile = useQuery({ queryKey: ["customer-me"], queryFn: customerApi.me, enabled: isCustomer });
  const [f, setF] = useState({ full_name: user?.full_name || "", phone: "", company_name: "" });

  useEffect(() => {
    if (profile.data) {
      setF({
        full_name: profile.data.full_name,
        phone: profile.data.phone || "",
        company_name: profile.data.company_name || "",
      });
    } else if (user) {
      setF((x) => ({ ...x, full_name: user.full_name }));
    }
  }, [profile.data, user]);

  const save = useMutation({
    mutationFn: () =>
      isCustomer
        ? customerApi.updateMe({
            full_name: f.full_name,
            phone: f.phone || null,
            company_name: f.company_name || null,
          })
        : authApi.updateMe({ full_name: f.full_name }),
    onSuccess: async () => {
      await refreshUser();
      qc.invalidateQueries();
      toast.success("Profile updated");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isCustomer && profile.isLoading) return <Loading />;
  if (profile.error) return <ErrorBox error={profile.error} />;

  const initials = (user?.full_name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card title="Personal Profile" subtitle="Update your display name and contact information.">
      <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[#E2E8F0]">
        <div className="size-14 rounded-full bg-[#2563EB] text-white text-lg font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div>
          <div className="text-base font-semibold text-[#0F172A]">{user?.full_name}</div>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge value={user?.role} label={ROLE_LABEL[user?.role]} />
            {isCustomer && profile.data?.created_at && (
              <span className="text-xs text-[#64748B]">Member since {formatDate(profile.data.created_at)}</span>
            )}
          </div>
        </div>
      </div>

      <form
        className="max-w-lg space-y-4"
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
        <Input label="Email Address" value={user?.email || ""} disabled hint="Contact an administrator to change email." />
        {isCustomer && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>
        )}
        <Button type="submit" loading={save.isPending}>
          Save Profile
        </Button>
      </form>
    </Card>
  );
}

function OrganizationTab() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isAdmin = user?.role === ROLE.ORG_ADMIN;
  const org = useQuery({ queryKey: ["org-me"], queryFn: orgApi.me });
  const [form, setForm] = useState({
    name: "",
    billing_email: "billing@acmecloud.io",
    currency: "USD",
    timezone: "America/New_York",
    tax_id: "US-94-3829104",
  });

  useEffect(() => {
    if (org.data) {
      setForm((prev) => ({
        ...prev,
        name: org.data.name || prev.name,
        billing_email: org.data.billing_email || prev.billing_email,
        currency: org.data.currency || prev.currency,
        timezone: org.data.timezone || prev.timezone,
        tax_id: org.data.tax_id || prev.tax_id,
      }));
    }
  }, [org.data]);

  const save = useMutation({
    mutationFn: () => orgApi.updateMine({ name: form.name }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org-me"] });
      toast.success("Organization settings saved");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (org.isLoading) return <Loading />;
  if (org.error) return <ErrorBox error={org.error} />;

  return (
    <Card title="Organization & Billing Identity" subtitle="Configure tenant details shown on customer invoices and portal.">
      <form
        className="max-w-xl space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm">
          <div>
            <div className="text-xs text-[#64748B]">Organization ID</div>
            <div className="font-semibold text-[#0F172A]">#{org.data.id}</div>
          </div>
          <StatusBadge value={org.data.status} />
        </div>

        <Input
          label="Organization Name"
          required
          disabled={!isAdmin}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Billing Contact Email"
            type="email"
            disabled={!isAdmin}
            value={form.billing_email}
            onChange={(e) => setForm({ ...form, billing_email: e.target.value })}
          />
          <Input
            label="Tax / VAT ID"
            disabled={!isAdmin}
            value={form.tax_id}
            onChange={(e) => setForm({ ...form, tax_id: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Default Currency"
            disabled={!isAdmin}
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            options={[
              { value: "USD", label: "USD — US Dollar" },
              { value: "EUR", label: "EUR — Euro" },
              { value: "GBP", label: "GBP — British Pound" },
            ]}
          />
          <Select
            label="Timezone"
            disabled={!isAdmin}
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            options={[
              { value: "America/New_York", label: "America/New_York (EST)" },
              { value: "UTC", label: "UTC" },
              { value: "Europe/London", label: "Europe/London (GMT)" },
            ]}
          />
        </div>
        {isAdmin && (
          <Button type="submit" loading={save.isPending}>
            Save Organization Settings
          </Button>
        )}
      </form>
    </Card>
  );
}

function SecurityTab() {
  const [f, setF] = useState({ current_password: "", new_password: "", confirm: "" });
  const change = useMutation({
    mutationFn: () =>
      authApi.changePassword({
        current_password: f.current_password,
        new_password: f.new_password,
      }),
    onSuccess: () => {
      toast.success("Password updated");
      setF({ current_password: "", new_password: "", confirm: "" });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const valid = f.new_password.length >= 8 && f.new_password === f.confirm;

  return (
    <Card title="Password & Authentication" subtitle="Ensure your workspace account stays secure.">
      <form
        className="max-w-md space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) change.mutate();
        }}
      >
        <Input
          label="Current Password"
          type="password"
          required
          value={f.current_password}
          onChange={(e) => setF({ ...f, current_password: e.target.value })}
        />
        <Input
          label="New Password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          hint="Must be 8–72 characters"
          value={f.new_password}
          onChange={(e) => setF({ ...f, new_password: e.target.value })}
        />
        <Input
          label="Confirm New Password"
          type="password"
          required
          error={f.confirm && !valid ? "Passwords do not match" : undefined}
          value={f.confirm}
          onChange={(e) => setF({ ...f, confirm: e.target.value })}
        />
        <Button type="submit" disabled={!valid} loading={change.isPending}>
          Update Password
        </Button>
      </form>
    </Card>
  );
}

function NotificationsAndApiTab() {
  const s = mockDb.getState().organization;
  const [prefs, setPrefs] = useState(s.notification_prefs);
  const [webhookUrl, setWebhookUrl] = useState(s.webhook_url);

  const toggle = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    s.notification_prefs = next;
    toast.success("Notification preference saved");
  };

  const copyKey = () => {
    navigator.clipboard?.writeText(s.api_key);
    toast.success("API key copied to clipboard");
  };

  return (
    <div className="space-y-6">
      <Card title="Alert & Email Preferences" subtitle="Choose which events trigger notifications.">
        <div className="divide-y divide-[#E2E8F0]">
          {[
            ["failed_payment", "Failed payment alerts", "Notify billing admins immediately when a charge fails."],
            ["sla_breach", "SLA breach warnings", "Alert supervisors 30 minutes before an SLA deadline expires."],
            ["new_subscription", "New subscriptions", "Send confirmation when customers start or upgrade a plan."],
            ["weekly_digest", "Weekly revenue digest", "Receive a Monday morning summary of MRR and churn."],
          ].map(([key, title, desc]) => (
            <label key={key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#0F172A]">{title}</div>
                <div className="text-xs text-[#64748B]">{desc}</div>
              </div>
              <input
                type="checkbox"
                checked={!!prefs[key]}
                onChange={() => toggle(key)}
                className="size-4 rounded border-[#E2E8F0] accent-[#2563EB] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </Card>

      <Card title="API Keys & Webhooks" subtitle="Integrate SubFlow billing events with your backend services.">
        <div className="space-y-4 max-w-xl">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-[#0F172A]">Live Secret Key</span>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-mono text-[#0F172A] truncate">
                {s.api_key}
              </code>
              <Button variant="secondary" size="sm" onClick={copyKey} leftIcon={<Copy className="size-3.5" />}>
                Copy
              </Button>
            </div>
          </div>

          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              s.webhook_url = webhookUrl;
              toast.success("Webhook endpoint updated");
            }}
          >
            <Input
              label="Webhook Endpoint URL"
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />
            <Button type="submit" variant="secondary" size="sm">
              Save Endpoint
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("profile");
  const isStaff = user?.role !== ROLE.SUPER_ADMIN;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your personal profile, organization preferences, security, and integrations."
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: "profile", label: "Profile", icon: <User className="size-3.5" /> },
          ...(isStaff
            ? [{ value: "organization", label: "Organization", icon: <Building2 className="size-3.5" /> }]
            : []),
          { value: "security", label: "Security", icon: <Lock className="size-3.5" /> },
          { value: "notifications", label: "Notifications & API", icon: <KeyRound className="size-3.5" /> },
        ]}
      />

      {tab === "profile" && <AccountTab />}
      {tab === "organization" && isStaff && <OrganizationTab />}
      {tab === "security" && <SecurityTab />}
      {tab === "notifications" && <NotificationsAndApiTab />}
    </div>
  );
}
