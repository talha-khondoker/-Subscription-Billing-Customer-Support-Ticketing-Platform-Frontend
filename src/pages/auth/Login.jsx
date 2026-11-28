import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/layout/AuthShell";
import { Button, Input } from "../../components/ui";
import { errorMessage } from "../../utils/format";

export default function Login() {
  const { user, login, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem("subflow_email") || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(!!localStorage.getItem("subflow_email"));
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      if (remember) localStorage.setItem("subflow_email", email);
      else localStorage.removeItem("subflow_email");
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(errorMessage(err));
      setShake(true);
      setTimeout(() => setShake(false), 450);
    } finally {
      setBusy(false);
    }
  };

  const launchDemo = (role = "org_admin") => {
    enterDemoMode(role);
    toast.success("Signed into interactive demo workspace");
    navigate("/dashboard");
  };

  return (
    <AuthShell title="Sign in" subtitle="Enter your credentials or preview the interactive demo workspace" shake={shake}>
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          required
          autoFocus
          autoComplete="username"
          leftIcon={<Mail className="size-4" />}
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          type={show ? "text" : "password"}
          required
          autoComplete="current-password"
          leftIcon={<Lock className="size-4" />}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
          rightElement={
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}
              className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
            >
              {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          }
        />

        {caps && <div className="text-xs font-medium text-[#D97706]">Caps Lock is enabled.</div>}

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded border-[#E2E8F0] accent-[#2563EB]"
            />
            <span>Remember my email</span>
          </label>
          <Link to="/" className="text-[#2563EB] hover:underline font-medium">
            Back to home
          </Link>
        </div>

        <Button type="submit" className="w-full" loading={busy}>
          Sign in
        </Button>
      </form>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2.5 text-[#64748B]">Or preview instantly</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => launchDemo("org_admin")}
          leftIcon={<Sparkles className="size-4 text-[#2563EB]" />}
        >
          Launch Interactive Demo (Org Admin)
        </Button>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="ghost" size="xs" onClick={() => launchDemo("agent")}>
            Agent View
          </Button>
          <Button variant="ghost" size="xs" onClick={() => launchDemo("customer")}>
            Customer View
          </Button>
          <Button variant="ghost" size="xs" onClick={() => launchDemo("super_admin")}>
            Platform View
          </Button>
        </div>
      </div>

      <p className="text-center text-xs text-[#64748B] mt-6">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
