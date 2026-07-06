import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { api, AuthResponse, getErrorMessage } from "../../api";
import { setAuth } from "../../store";
import { Button } from "../Button";
import { Field } from "../Field";
import { TiltCard } from "../TiltCard";
import { cn } from "../../utils";

function Alert({ type, message }: { type: "error" | "success" | "info"; message: string }) {
  const styles = { error: "alert-error", success: "alert-success", info: "alert-info" };
  return <p className={cn("rounded-xl px-4 py-3 text-sm font-medium", styles[type])} role="alert">{message}</p>;
}

export function AuthPanel({ redirectTo = "/" }: { redirectTo?: string }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"register" | "login">("login");
  const [form, setForm] = useState({
    firstName: "Demo",
    lastName: "User",
    email: "demo@skillmatch.local",
    password: "Password123",
    phone: "0771234567",
    role: "JOB_SEEKER",
  });
  const mutation = useMutation({
    mutationFn: async () => (await api.post<AuthResponse>(`/auth/${mode}`, mode === "login" ? { email: form.email, password: form.password } : form)).data,
    onSuccess: (data) => {
      dispatch(
        setAuth({
          token: data.accessToken,
          userId: data.user.id,
          email: data.user.email,
          name: `${data.user.firstName} ${data.user.lastName}`,
          role: data.user.role,
        }),
      );
      navigate(redirectTo);
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <form onSubmit={submit} className="h-full">
      <TiltCard className="ui-card glass-panel-strong animate-enter ui-card-pad-md grid h-full gap-5 sm:ui-card-pad-lg">
        <div className="rounded-2xl gradient-surface ui-card-pad-md">
          <p className="chip-accent inline-flex items-center gap-2 rounded-full px-3 py-1 !border-white/20 !bg-white/15 !text-white">
            <Sparkles size={12} />
            <span className="eyebrow !text-[0.65rem] !text-white/90">{mode === "login" ? "Welcome back" : "Create account"}</span>
          </p>
          <h2 className="heading-section mt-4 !text-white">{mode === "login" ? "Sign in" : "Join SkillMatch"}</h2>
          <p className="body-md mt-2 !text-white/80">Professional network for jobs, posts, and AI matching.</p>
        </div>
        <div className="grid grid-cols-2 rounded-2xl bg-brand-snow/50 p-1">
          {(["login", "register"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={cn("rounded-xl px-4 py-3 text-sm font-bold capitalize transition", mode === item ? "gradient-primary text-white shadow-brand" : "text-muted hover:text-ink")}
            >
              {item}
            </button>
          ))}
        </div>
        {mode === "register" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <Field label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </div>
        ) : null}
        <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {mode === "register" ? (
          <>
            <Field label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label className="grid gap-2 text-sm font-medium text-muted">
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field h-12 rounded-2xl px-4">
                <option value="JOB_SEEKER">Job seeker</option>
                <option value="EMPLOYER">Employer</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
          </>
        ) : null}
        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          {!mutation.isPending ? <ArrowRight size={16} /> : <span className="spinner" />}
        </Button>
        {mutation.error ? (
          <Alert type="error" message={getErrorMessage(mutation.error, "Login or registration failed. Check your email and password.")} />
        ) : null}
      </TiltCard>
    </form>
  );
}
