import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Building2, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import toast from "react-hot-toast";
import { authApi, orgApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/layout/AuthShell";
import { Button, Input, Select, Tabs } from "../../components/ui";
import { errorMessage } from "../../utils/format";

function strength(p) {
  let n = 0;
  if (p.length >= 8) n++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++;
  if (/\d/.test(p)) n++;
  if (/[^A-Za-z0-9]/.test(p)) n++;
  return n;
}

const LEVELS = [
  ["Too weak", "bg-[#DC2626]"],
  ["Weak", "bg-[#DC2626]"],
  ["Fair", "bg-[#D97706]"],
  ["Good", "bg-[#2563EB]"],
  ["Strong", "bg-[#16A34A]"],
];

export default function Register() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [kind, setKind] = useState("customer");
  const [f, setF] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm: "",
    organization_id: "",
    organization_name: "",
  });
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);

  const orgs = useQuery({
    queryKey: ["public-orgs"],
    queryFn: orgApi.publicList,
    enabled: kind === "customer",
  });

  if (user) return <Navigate to="/dashboard" replace />;

  const score = strength(f.password);
  const match = f.confirm.length > 0 && f.password === f.confirm;
  const valid =
    f.password.length >= 8 &&
    f.password.length <= 72 &&
    f.password === f.confirm &&
    terms &&
    (kind === "customer" ? !!f.organization_id : f.organization_name.trim().length >= 2);

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    try {
      if (kind === "customer") {
        await authApi.register({
          full_name: f.full_name,
          email: f.email,
          password: f.password,
          organization_id: Number(f.organization_id),
        });
      } else {
        await authApi.registerOrganization({
          organization_name: f.organization_name,
          admin_full_name: f.full_name,
          admin_email: f.email,
          admin_password: f.password,
        });
      }
      await login(f.email, f.password);
      toast.success(kind === "customer" ? "Account created!" : "Organization workspace created!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(errorMessage(err));
      setShake(true);
      setTimeout(() => setShake(false), 450);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Select your workspace role to get started" shake={shake}>
      <div className="space-y-4">
        <Tabs
          active={kind}
          onChange={setKind}
          className="w-full grid grid-cols-2"
          tabs={[
            { value: "customer", label: "Customer", icon: <User className="size-3.5" /> },
            { value: "organization", label: "Organization", icon: <Building2 className="size-3.5" /> },
          ]}
        />

        <form onSubmit={submit} className="space-y-3.5">
          {kind === "organization" && (
            <Input
              label="Organization Name"
              required
              minLength={2}
              leftIcon={<Building2 className="size-4" />}
              value={f.organization_name}
              onChange={(e) => setF({ ...f, organization_name: e.target.value })}
            />
          )}
          <Input
            label={kind === "organization" ? "Admin Full Name" : "Full Name"}
            required
            autoFocus
            leftIcon={<User className="size-4" />}
            value={f.full_name}
            onChange={(e) => setF({ ...f, full_name: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            required
            autoComplete="username"
            spellCheck={false}
            leftIcon={<Mail className="size-4" />}
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
          />

          {kind === "customer" && (
            <Select
              label="Organization"
              required
              value={f.organization_id}
              disabled={orgs.isLoading || orgs.isError}
              onChange={(e) => setF({ ...f, organization_id: e.target.value })}
              placeholder={
                orgs.isLoading
                  ? "Loading organizations…"
                  : orgs.isError
                  ? "Could not load organizations"
                  : "Select your organization…"
              }
              options={(orgs.data || []).map((o) => ({ value: String(o.id), label: o.name }))}
            />
          )}

          <Input
            label="Password"
            type={show ? "text" : "password"}
            required
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            leftIcon={<Lock className="size-4" />}
            value={f.password}
            onChange={(e) => setF({ ...f, password: e.target.value })}
            rightElement={
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-pressed={show}
                aria-label={show ? "Hide password" : "Show password"}
                className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
              >
                {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            }
          />

          {f.password && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                <div
                  className={`h-full transition-all ${LEVELS[score][1]}`}
                  style={{ width: `${(score / 4) * 100}%` }}
                />
              </div>
              <div className="text-[11px] text-[#64748B]">Strength: {LEVELS[score][0]}</div>
            </div>
          )}

          <Input
            label="Confirm Password"
            type={showConfirm ? "text" : "password"}
            required
            autoComplete="new-password"
            leftIcon={<Lock className="size-4" />}
            error={f.confirm && !match ? "Passwords do not match" : undefined}
            value={f.confirm}
            onChange={(e) => setF({ ...f, confirm: e.target.value })}
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-pressed={showConfirm}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <label className="inline-flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="size-4 rounded border-[#E2E8F0] accent-[#2563EB]"
            />
            <span>I agree to the terms of service and privacy policy</span>
          </label>

          <Button type="submit" className="w-full" disabled={!valid} loading={busy}>
            {kind === "customer" ? "Create Account" : "Create Organization"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#64748B]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
