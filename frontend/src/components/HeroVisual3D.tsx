import { CheckCircle2, Sparkles, TrendingUp, ShieldCheck, MapPin, Briefcase } from "lucide-react";

/** Clean, Realistic Flat-SaaS Candidate Match Score Mockup (Zero 3D Gimmicks) */
export function HeroVisual3D() {
  return (
    <div className="relative mx-auto w-full max-w-[400px]">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {/* Header Profile Info */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex size-11 items-center justify-center rounded-xl bg-blue-600 font-bold text-sm text-white shadow-xs">
              AR
              <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white">
                <CheckCircle2 size={10} className="text-white" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="font-display text-sm font-bold text-slate-900">Alex Rivera</p>
                <ShieldCheck size={14} className="text-blue-600" />
              </div>
              <p className="text-xs text-slate-500 font-medium">Senior Full-Stack Engineer</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
            <Sparkles size={12} className="text-emerald-600" />
            94% Match
          </div>
        </div>

        {/* AI Match Score Progress Metric */}
        <div className="mt-4 rounded-lg bg-slate-50 p-3 border border-slate-100">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Sparkles size={12} className="text-blue-600" /> AI Skill Overlap
            </span>
            <span className="font-bold text-blue-600">Top 3% Candidate</span>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-blue-600" style={{ width: "94%" }} />
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Required Skills: 5/5 matched</span>
            <span>Experience: 5+ Years</span>
          </div>
        </div>

        {/* Verified Technical Skills */}
        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Verified Technical Skills</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["React", "TypeScript", "Spring Boot", "PostgreSQL", "Docker"].map((skill, index) => (
              <span
                key={skill}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                  index < 3
                    ? "bg-blue-50 text-blue-700 border border-blue-100 font-semibold"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {index < 3 && <CheckCircle2 size={11} className="text-blue-600" />}
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Meta Details */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin size={13} className="text-slate-400" /> Colombo / Remote
          </span>
          <span className="flex items-center gap-1 font-semibold text-slate-700">
            <Briefcase size={13} className="text-slate-400" /> Full-Time Role
          </span>
        </div>
      </div>

      {/* Floating mini stat badge */}
      <div className="absolute -bottom-3 -left-3 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md flex items-center gap-2">
        <div className="flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
          <TrendingUp size={14} />
        </div>
        <p className="text-xs font-bold text-slate-800">3x Faster Shortlisting</p>
      </div>
    </div>
  );
}
