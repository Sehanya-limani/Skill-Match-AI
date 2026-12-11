import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthPanel } from "../components/auth/AuthPanel";

export function LoginPage() {
  return (
    <main className="auth-stage relative flex min-h-screen items-center overflow-hidden px-5 py-8 sm:px-10 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:34px_34px]" />
        <Link to="/" className="relative z-10 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left Information Column */}
        <div className="lg:col-span-7 space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-teal-100">
            <Sparkles size={14} className="text-teal-300" />
            SkillMatch AI member access
          </div>

          <h1 className="font-display max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.08]">
            A better place to build the next chapter of your career.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-200">
            Discover relevant opportunities, understand your fit, and keep your hiring work moving from one focused workspace.
          </p>

          <div className="grid gap-5 border-y border-white/15 py-6 sm:grid-cols-2">
            {[
              {
                title: "For Job Seekers",
                desc: "Upload CV, see instant AI skill match scores, track application statuses.",
                icon: CheckCircle2,
              },
              {
                title: "For Employers",
                desc: "Post vacancies, review pre-screened applicant scores, schedule interviews.",
                icon: TrendingUp,
              },
            ].map((card) => (
              <div key={card.title} className="border-l border-teal-300/70 pl-4">
                <div className="flex items-center gap-2 font-bold text-sm text-white">
                  <card.icon size={16} />
                  <span>{card.title}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{card.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 text-sm font-medium text-slate-200">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-teal-300" /> Secure, role-based access
            </span>
          </div>
        </div>

        {/* Right Auth Card Column */}
        <div className="lg:col-span-5">
          <AuthPanel redirectTo="/workspace" />
        </div>
      </div>
      </div>
    </main>
  );
}
