import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { api, AuthResponse, getErrorMessage } from "../../api";
import { setAuth } from "../../store";
import { Button } from "../Button";
import { Field } from "../Field";
import { cn } from "../../utils";

export function AuthPanel({ redirectTo = "/" }: { redirectTo?: string }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({
    firstName: "Demo",
    lastName: "User",
    email: "demo@skillmatch.local",
    password: "Password123",
    confirmPassword: "Password123",
    phone: "0771234567",
    role: "JOB_SEEKER",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const { confirmPassword: _confirmPassword, ...registration } = form;
      return (
        await api.post<AuthResponse>(
          `/auth/${mode}`,
          mode === "login" ? { email: form.email, password: form.password } : registration,
        )
      ).data;
    },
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
    if (mode === "register" && form.password !== form.confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }
    setLocalError("");
    mutation.mutate();
  }

  const [localError, setLocalError] = useState("");

  function setDemoCredentials(role: "JOB_SEEKER" | "EMPLOYER" | "ADMIN") {
    if (role === "JOB_SEEKER") {
      setForm((prev) => ({
        ...prev,
        email: "demo@skillmatch.local",
        password: "Password123",
        role: "JOB_SEEKER",
      }));
    } else if (role === "EMPLOYER") {
      setForm((prev) => ({
        ...prev,
        email: "employer@skillmatch.local",
        password: "Password123",
        role: "EMPLOYER",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        email: "admin@skillmatch.local",
        password: "Password123",
        role: "ADMIN",
      }));
    }
  }

  return (
    <div className="auth-panel rounded-3xl p-6 sm:p-8">
      {/* Mode Switcher */}
      <div className="flex rounded-xl bg-slate-100 p-1">
        {(["login", "register"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-bold capitalize transition duration-150",
              mode === item
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900",
            )}
          >
            {item === "login" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <h2 className="font-display text-xl font-bold text-slate-900">
          {mode === "login" ? "Welcome back" : "Join SkillMatch AI"}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {mode === "login"
            ? "Enter your credentials to access your talent workspace."
            : "Create your profile to apply for jobs and test AI matching."}
        </p>
      </div>

      {/* Quick Demo Autofill Pills */}
      {mode === "login" && (
        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1">
            <Sparkles size={12} /> One-Click Demo Credentials
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDemoCredentials("JOB_SEEKER")}
              className="rounded-md border border-blue-200 bg-white px-2 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-50 transition"
            >
              Candidate
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials("EMPLOYER")}
              className="rounded-md border border-blue-200 bg-white px-2 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-50 transition"
            >
              Employer
            </button>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === "register" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="First Name"
              placeholder="e.g. Sarah"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
            <Field
              label="Last Name"
              placeholder="e.g. Connor"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
        )}

        <Field
          label="Email Address"
          type="email"
          placeholder="name@company.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        {mode === "register" && (
          <Field
            label="Confirm Password"
            type="password"
            placeholder="Repeat your password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            required
          />
        )}

        <Field
          label="Password"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        {mode === "register" && (
          <>
            <Field
              label="Phone Number"
              type="tel"
              placeholder="0771234567 (10 digits)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
              Account Role
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field h-10 w-full rounded-xl px-3 text-sm font-medium text-slate-900 focus:outline-none"
              >
                <option value="JOB_SEEKER">Job Seeker (Candidate)</option>
                <option value="EMPLOYER">Employer (Recruiter / Hiring Team)</option>
              </select>
            </label>
          </>
        )}

        {localError || mutation.error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700" role="alert">
            {localError || getErrorMessage(mutation.error, "Authentication failed. Please verify your email and password.")}
          </div>
        ) : null}

        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? "Authenticating…" : mode === "login" ? "Sign In" : "Create Account"}
          {!mutation.isPending ? <ArrowRight size={16} /> : <span className="spinner" />}
        </Button>
      </form>
    </div>
  );
}
