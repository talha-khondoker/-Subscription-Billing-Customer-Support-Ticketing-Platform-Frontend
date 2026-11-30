import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../api";
import AuthShell from "../../components/layout/AuthShell";
import { Button, Input, Modal } from "../../components/ui";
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
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmNewPwd, setShowConfirmNewPwd] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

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

  const openForgot = () => {
    setResetEmail(email || "");
    setResetToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResetSent(false);
    setForgotOpen(true);
  };

  const requestReset = async (e) => {
    e.preventDefault();
    setResetBusy(true);
    try {
      const res = await authApi.forgotPassword({ email: resetEmail });
      setResetSent(true);
      if (res.reset_token) {
        setResetToken(res.reset_token);
        toast.success("Reset token generated. Enter your new password below.");
      } else {
        toast.success(res.message || "If that email exists, reset instructions were sent.");
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setResetBusy(false);
    }
  };

  const completeReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setResetBusy(true);
    try {
      await authApi.resetPassword({ token: resetToken, new_password: newPassword });
      toast.success("Password reset! You can now sign in.");
      setEmail(resetEmail);
      setPassword("");
      setForgotOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setResetBusy(false);
    }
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
          spellCheck={false}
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
              aria-pressed={show}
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
          <button
            type="button"
            onClick={openForgot}
            className="text-[#2563EB] hover:underline font-medium cursor-pointer"
          >
            Forgot password?
          </button>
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

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle={
          resetToken
            ? "Choose a new password for your account."
            : "Enter your account email address to receive password reset instructions."
        }
      >
        {!resetToken ? (
          <form onSubmit={requestReset} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              leftIcon={<Mail className="size-4" />}
              placeholder="you@company.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
            {resetSent && (
              <p className="text-xs text-[#64748B]">
                If an account with that email exists, reset instructions have been prepared.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={resetBusy}>
                Continue
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={completeReset} className="space-y-4">
            <Input
              label="New Password"
              type={showNewPwd ? "text" : "password"}
              required
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              leftIcon={<Lock className="size-4" />}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                  aria-pressed={showNewPwd}
                  aria-label={showNewPwd ? "Hide new password" : "Show new password"}
                  className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
                >
                  {showNewPwd ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </button>
              }
            />
            <Input
              label="Confirm New Password"
              type={showConfirmNewPwd ? "text" : "password"}
              required
              autoComplete="new-password"
              leftIcon={<Lock className="size-4" />}
              error={confirmNewPassword && newPassword !== confirmNewPassword ? "Passwords do not match" : undefined}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPwd(e.target.value)}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmNewPwd(!showConfirmNewPwd)}
                  aria-pressed={showConfirmNewPwd}
                  aria-label={showConfirmNewPwd ? "Hide confirm password" : "Show confirm password"}
                  className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
                >
                  {showConfirmNewPwd ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              }
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={resetBusy}
                disabled={newPassword.length < 8 || newPassword !== confirmNewPassword}
              >
                Reset Password
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AuthShell>
  );
}
