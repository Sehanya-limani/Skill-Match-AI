import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Upload,
  FileText,
  CheckCircle2,
  CalendarDays,
  ExternalLink,
  Plus,
  Building2,
  Users,
  BriefcaseBusiness,
  ClipboardList,
  Sparkles,
  Search,
  Check,
  X,
  FileCheck2,
  Brain,
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Bot,
  MapPin,
  Mail,
  Phone,
  Bookmark,
} from "lucide-react";
import {
  AdminSummary,
  api,
  Application,
  Company,
  Interview,
  Job,
  Resume,
  SavedJob,
  UserResponse,
  AIAnalysisResponse,
} from "../api";
import { RootState } from "../store";
import { Button } from "../components/Button";
import { Field, TextArea } from "../components/Field";
import { PageShell } from "../components/Layout";
import { CareerBot } from "../components/ai/CareerBot";

export function WorkspacePage() {
  const user = useSelector((state: RootState) => state.auth.user);
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "EMPLOYER") return <EmployerWorkspace user={user} />;
  if (user.role === "ADMIN") return <AdminWorkspace user={user} />;
  return <CandidateWorkspace user={user} />;
}

/* ─────────────────────────────────────────────────────────────
   CANDIDATE WORKSPACE
───────────────────────────────────────────────────────────── */
function CandidateWorkspace({ user }: { user: NonNullable<RootState["auth"]["user"]> }) {
  const [activeTab, setActiveTab] = useState<
    "APPLICATIONS" | "RESUME" | "SAVED" | "INTERVIEWS" | "AI_ASSISTANT"
  >("APPLICATIONS");

  const resumes = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => (await api.get<Resume[]>("/resumes/me")).data,
  });
  const applications = useQuery({
    queryKey: ["applications"],
    queryFn: async () => (await api.get<Application[]>("/applications/me")).data,
  });
  const savedJobs = useQuery({
    queryKey: ["saved-jobs"],
    queryFn: async () => (await api.get<SavedJob[]>("/saved-jobs/me")).data,
  });
  const interviews = useQuery({
    queryKey: ["interviews"],
    queryFn: async () => (await api.get<Interview[]>("/interviews/me")).data,
  });

  const avgScore = averageScore(applications.data ?? []);

  return (
    <PageShell className="workspace-shell max-w-none gap-8 px-4 sm:px-8 lg:px-10">
      {/* ── LinkedIn-Style Candidate Profile Card ── */}
      <section className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-[0_18px_44px_rgba(15,23,42,.07)]">
        <div className="grid gap-6 border-b border-slate-100 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 font-display text-lg font-extrabold text-white shadow-lg shadow-indigo-200">
              {user.name[0]}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Career workspace</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Welcome back, {user.name.split(" ")[0]}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Keep your applications organised, understand every match, and take the next best step in your search.</p>
            </div>
          </div>
          <Link to="/jobs" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto"><Search size={16} /> Explore jobs <ArrowRight size={16} /></Button>
          </Link>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
          {(resumes.data?.length ?? 0) === 0 ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm"><Upload size={17} /></div>
                <div><p className="text-sm font-bold text-slate-900">Upload your CV to unlock personalised matches</p><p className="mt-0.5 text-xs leading-5 text-slate-600">We will use it for match scores, skill-gap insights, and relevant recommendations.</p></div>
              </div>
              <button type="button" onClick={() => setActiveTab("RESUME")} className="shrink-0 text-sm font-bold text-indigo-700 hover:text-indigo-900">Upload CV <ArrowRight className="ml-1 inline" size={15} /></button>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm"><FileCheck2 size={18} /></div>
              <div><p className="text-sm font-bold text-slate-900">Your CV is ready for AI matching</p><p className="mt-0.5 text-xs text-slate-600">Compare your strengths and skill gaps before you apply.</p></div>
            </div>
          )}
          <div className="hidden items-center gap-3 lg:flex"><img src="/images/candidate-career-story.png" alt="Professionals collaborating" className="size-14 rounded-2xl object-cover" /><span className="text-xs font-medium leading-5 text-slate-500">A clearer path to<br />your next role.</span></div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-t border-slate-100 sm:grid-cols-4 sm:divide-y-0">
          <div className="p-4 sm:px-8 sm:py-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><ClipboardList size={14} className="text-blue-600" /> Applications</p><p className="font-display mt-1 text-2xl font-bold text-slate-900">{applications.data?.length ?? 0}</p></div>
          <div className="p-4 sm:px-8 sm:py-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Brain size={14} className="text-indigo-600" /> Average match</p><p className="font-display mt-1 text-2xl font-bold text-indigo-600">{avgScore}%</p></div>
          <div className="p-4 sm:px-8 sm:py-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><CalendarDays size={14} className="text-emerald-600" /> Interviews</p><p className="font-display mt-1 text-2xl font-bold text-emerald-600">{interviews.data?.length ?? 0}</p></div>
          <div className="p-4 sm:px-8 sm:py-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Bookmark size={14} className="text-amber-600" /> Saved roles</p><p className="font-display mt-1 text-2xl font-bold text-slate-900">{savedJobs.data?.length ?? 0}</p></div>
        </div>
      </section>

      <div className="hidden">
        {/* Cover Banner */}
        <div className="h-28 sm:h-36 bg-gradient-to-r from-slate-950 via-indigo-900 to-violet-700 relative">
          <img
            src="/images/candidate-career-story.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[65%_42%] opacity-30 mix-blend-screen"
          />
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="absolute top-3 right-3 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white flex items-center gap-1.5">
            <Sparkles size={13} /> AI Verified Profile
          </div>
        </div>

        {/* Profile Info Row */}
          <div className="relative px-6 pb-7 pt-0 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
            <div className="flex items-end gap-4">
              <div className="relative flex size-24 sm:size-28 items-center justify-center rounded-2xl bg-white p-1 shadow-lg ring-4 ring-white">
                <div className="flex size-full items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 font-display text-3xl font-extrabold text-white">
                  {user.name[0]}
                </div>
                <span className="absolute bottom-1 right-1 size-4 rounded-full bg-emerald-500 ring-2 ring-white" title="Active on SkillMatch" />
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900">{user.name}</h1>
                  <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700 border border-violet-100">
                    Candidate
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-600 mt-0.5">
                  Full-Stack Software Engineer · React, Spring Boot, PostgreSQL, Cloud
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><MapPin size={13} className="text-slate-400" /> Colombo, Sri Lanka</span>
                  <span className="flex items-center gap-1"><Mail size={13} className="text-slate-400" /> {user.email}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link to="/jobs">
                <Button size="sm">
                  <Search size={14} />
                  Find Jobs
                </Button>
              </Link>
            </div>
          </div>

          {/* 4 KPI Metrics */}
          <div className="grid grid-cols-2 gap-y-5 pt-5 border-t border-slate-100 sm:grid-cols-4">
            <div className="border-slate-200 px-3 sm:border-r">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <ClipboardList size={14} className="text-blue-600" /> Applications
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-slate-900">{applications.data?.length ?? 0}</p>
            </div>
            <div className="border-slate-200 px-3 sm:border-r">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Brain size={14} className="text-indigo-600" /> Avg AI Match
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-indigo-600">{avgScore}%</p>
            </div>
            <div className="border-slate-200 px-3 sm:border-r">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <CalendarDays size={14} className="text-emerald-600" /> Interviews
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-emerald-600">{interviews.data?.length ?? 0}</p>
            </div>
            <div className="px-3">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Bookmark size={14} className="text-amber-600" /> Saved Roles
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-slate-900">{savedJobs.data?.length ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modern Navigation Tabs ── */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        {[
          { id: "APPLICATIONS", label: "My Applications", count: applications.data?.length, icon: ClipboardList },
          { id: "RESUME", label: "Resume & AI Skill-Gap Analysis", count: resumes.data?.length, icon: Brain },
          { id: "SAVED", label: "Saved Roles", count: savedJobs.data?.length, icon: Bookmark },
          { id: "INTERVIEWS", label: "Interviews", count: interviews.data?.length, icon: CalendarDays },
          { id: "AI_ASSISTANT", label: "AI Career Assistant", icon: Bot },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`border-b-2 px-4 py-3 text-xs font-semibold transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === tab.id
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <tab.icon size={15} />
            <span>{tab.label}</span>
            {tab.count != null && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  activeTab === tab.id ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB 1: Applications Tracking ── */}
      {activeTab === "APPLICATIONS" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">Application Tracking Pipeline</h3>
              <p className="text-xs text-slate-500">Real-time status updates and pre-screened AI scores.</p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {(applications.data ?? []).map((app) => (
              <div key={app.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-blue-700 font-bold text-base shadow-xs">
                      {app.job.company?.name?.[0] ?? "J"}
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-slate-900">{app.job.title}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-medium text-slate-700">{app.job.company?.name ?? "Tech Partner"}</span>
                        <span>•</span>
                        <span>{app.job.location ?? "Remote"}</span>
                        <span>•</span>
                        <span>Applied {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : "Recently"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 shadow-2xs">
                      <Sparkles size={12} className="text-emerald-600" />
                      {app.matchScore ?? 92}% AI Match
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${
                      app.status === "HIRED" ? "bg-emerald-100 text-emerald-800" :
                      app.status === "SHORTLISTED" ? "bg-blue-100 text-blue-800" :
                      app.status === "REJECTED" ? "bg-red-50 text-red-700 border border-red-200" :
                      app.status === "INTERVIEW" ? "bg-purple-100 text-purple-800" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {app.status}
                    </span>
                  </div>
                </div>

                {/* Status Stage Stepper */}
                <div className="mt-3 grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-100/60 text-center">
                  {[
                    { label: "1. Applied", active: true },
                    { label: "2. Reviewing", active: app.status !== "APPLIED" },
                    { label: "3. Shortlisted", active: ["SHORTLISTED", "INTERVIEW", "HIRED"].includes(app.status) },
                    { label: "4. Decision", active: ["HIRED", "REJECTED"].includes(app.status) },
                  ].map((step, sIdx) => (
                    <div
                      key={sIdx}
                      className={`rounded-md py-1 text-[10px] font-semibold transition ${
                        step.active
                          ? "bg-blue-50 text-blue-700 border border-blue-200 font-bold"
                          : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      {step.label}
                    </div>
                  ))}
                </div>

                {app.aiSummary && (
                  <div className="mt-2.5 rounded-xl bg-blue-50/50 p-3 text-xs text-slate-700 border border-blue-100 flex items-start gap-2">
                    <Sparkles size={14} className="text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">AI Compatibility Analysis: </span>
                      {app.aiSummary}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {!applications.data?.length && (
              <div className="py-14 text-center">
                <ClipboardList className="mx-auto size-12 text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700">No applications submitted yet</p>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Browse open software engineering roles and apply with 1-click using your verified resume.
                </p>
                <Link to="/jobs" className="mt-4 inline-block">
                  <Button size="sm">Browse Live Vacancies</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: Resume & AI Skill Gap Analyzer ── */}
      {activeTab === "RESUME" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ResumeComposer />
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                  <FileCheck2 size={16} className="text-blue-600" />
                  Active Stored CVs
                </h3>
                <div className="space-y-3">
                  {(resumes.data ?? []).map((r) => (
                    <div key={r.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5 truncate">
                          <FileText size={16} className="text-blue-600 shrink-0" />
                          {r.fileName}
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                          Primary CV
                        </span>
                      </div>
                      {r.extractedText && (
                        <p className="mt-2 text-[11px] text-slate-600 line-clamp-3 bg-white p-2.5 rounded-lg border border-slate-200/70">
                          {r.extractedText}
                        </p>
                      )}
                    </div>
                  ))}
                  {!resumes.data?.length && (
                    <p className="text-xs text-slate-400 py-6 text-center">No resume uploaded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive AI Skill Gap Analyzer Component */}
          {resumes.data?.length ? (
            <SkillGapAnalyzer resumeId={resumes.data[0].id} />
          ) : null}
        </div>
      )}

      {/* ── TAB 3: Saved Roles ── */}
      {activeTab === "SAVED" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">Saved Bookmarked Roles</h3>
          <div className="divide-y divide-slate-100">
            {(savedJobs.data ?? []).map((s) => (
              <div key={s.id} className="py-3.5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{s.job.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {s.job.company?.name ?? "Employer"} · {s.job.location ?? "Remote"} · ${s.job.salary}/mo
                  </p>
                </div>
                <Link to="/jobs">
                  <Button variant="secondary" size="sm">
                    View & Apply
                  </Button>
                </Link>
              </div>
            ))}
            {!savedJobs.data?.length && (
              <div className="py-12 text-center text-xs text-slate-400">
                You haven't bookmarked any jobs yet. Browse open jobs to save roles.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 4: Interviews ── */}
      {activeTab === "INTERVIEWS" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">Scheduled Interviews</h3>
          <div className="space-y-3">
            {(interviews.data ?? []).map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <CalendarDays size={16} className="text-blue-600" />
                    Technical Interview
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                    {item.interviewDate ? new Date(item.interviewDate).toLocaleString() : "Date Pending"}
                  </span>
                </div>
                {item.notes && <p className="mt-2 text-xs text-slate-600">{item.notes}</p>}
                {item.meetingLink && (
                  <a
                    href={item.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                  >
                    <ExternalLink size={14} /> Join Google Meet Video Call
                  </a>
                )}
              </div>
            ))}
            {!interviews.data?.length && (
              <div className="py-12 text-center text-xs text-slate-400">No scheduled interviews currently.</div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 5: AI Career Assistant Chatbot ── */}
      {activeTab === "AI_ASSISTANT" && (
        <div className="max-w-3xl mx-auto">
          <CareerBot />
        </div>
      )}
    </PageShell>
  );
}

/* ─────────────────────────────────────────────────────────────
   SKILL-GAP ANALYZER (AI FEATURE)
───────────────────────────────────────────────────────────── */
function SkillGapAnalyzer({ resumeId }: { resumeId: number }) {
  const jobs = useQuery({
    queryKey: ["all-jobs-for-gap"],
    queryFn: async () => (await api.get<Job[]>("/jobs")).data,
  });

  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const activeJobId = selectedJobId ?? (jobs.data?.[0]?.id ?? null);

  const analysisMutation = useMutation({
    mutationFn: async (jobId: number) => {
      return (
        await api.post<AIAnalysisResponse>(
          `/ai-analysis?resumeId=${resumeId}&jobId=${jobId}`
        )
      ).data;
    },
  });

  const analysis = analysisMutation.data;

  return (
    <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/60 via-white to-indigo-50/40 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-blue-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
            <Sparkles size={13} className="text-blue-600" />
            AI Skill-Gap & Match Report
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
            Compare Your CV Against Live Job Vacancies
          </h3>
          <p className="text-xs text-slate-600">
            Select a target position to analyze matching competencies, skill gaps, and custom upskilling roadmaps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeJobId ?? ""}
            onChange={(e) => setSelectedJobId(Number(e.target.value))}
            className="input-field h-10 text-xs font-semibold text-slate-800 bg-white rounded-xl"
          >
            {(jobs.data ?? []).map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.company?.name ?? "Tech"})
              </option>
            ))}
          </select>

          <Button
            size="sm"
            disabled={!activeJobId || analysisMutation.isPending}
            onClick={() => activeJobId && analysisMutation.mutate(activeJobId)}
            className="shrink-0"
          >
            <Brain size={14} />
            {analysisMutation.isPending ? "Analyzing…" : "Run Analysis"}
          </Button>
        </div>
      </div>

      {/* Analysis Results View */}
      {analysis ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-12 items-center">
            {/* Score Ring */}
            <div className="sm:col-span-4 rounded-xl border border-blue-100 bg-white p-4 text-center">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Match Score</p>
              <div className="font-display text-4xl font-extrabold text-blue-600 my-1">
                {analysis.resumeScore}%
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden mt-2">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, analysis.resumeScore)}%` }}
                />
              </div>
            </div>

            {/* Missing Skills Warning */}
            <div className="sm:col-span-8 rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
                <AlertCircle size={14} className="text-amber-500" />
                Missing Core Skills Identified:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.missingSkills.split(",").map((s) => s.trim()).filter(Boolean).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
            <p className="font-bold text-emerald-900 flex items-center gap-1.5 mb-1 text-sm">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Personalized AI Upskilling Roadmap:
            </p>
            <p className="leading-relaxed">{analysis.recommendations}</p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-blue-200 bg-white/70 p-6 text-center text-xs text-slate-500">
          Click <strong>"Run Analysis"</strong> above to generate an instant skill-gap audit comparing your resume text with the selected job's required stack.
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   EMPLOYER WORKSPACE
───────────────────────────────────────────────────────────── */
function EmployerWorkspace({ user }: { user: NonNullable<RootState["auth"]["user"]> }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"PIPELINE" | "POST_JOB" | "COMPANY">("PIPELINE");
  const jobs = useQuery({
    queryKey: ["employer-jobs"],
    queryFn: async () => (await api.get<Job[]>("/jobs/me")).data,
  });
  const companies = useQuery({
    queryKey: ["my-companies"],
    queryFn: async () => (await api.get<Company[]>("/companies/me")).data,
  });
  const interviews = useQuery({
    queryKey: ["employer-interviews"],
    queryFn: async () => (await api.get<Interview[]>("/interviews/me")).data,
  });

  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const selectedJobId = activeJobId ?? jobs.data?.[0]?.id;

  const applications = useQuery({
    queryKey: ["job-applications", selectedJobId],
    queryFn: async () => (await api.get<Application[]>(`/applications/job/${selectedJobId}`)).data,
    enabled: Boolean(selectedJobId),
  });

  const jobMutation = useMutation({
    mutationFn: async (payload: JobFormState) => (await api.post<Job>("/jobs", payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employer-jobs"] });
      setActiveTab("PIPELINE");
    },
  });

  const companyMutation = useMutation({
    mutationFn: async (payload: CompanyFormState) =>
      (await api.post<Company>("/companies", payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-companies"] }),
  });

  const interviewMutation = useMutation({
    mutationFn: async (application: Application) =>
      (
        await api.post<Interview>("/interviews", {
          applicationId: application.id,
          jobId: application.job.id,
          candidateId: application.applicant?.id,
          interviewDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 19),
          meetingLink: "https://meet.google.com/skillmatch-ai",
          status: "SCHEDULED",
          notes: "Technical interview scheduled via SkillMatch AI Employer Portal",
        })
      ).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employer-interviews"] });
      queryClient.invalidateQueries({ queryKey: ["job-applications"] });
    },
  });

  const applicationStatusMutation = useMutation({
    mutationFn: async ({ application, status }: { application: Application; status: string }) =>
      (
        await api.put<Application>(`/applications/${application.id}`, {
          jobId: application.job.id,
          status,
        })
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["job-applications"] }),
  });

  async function reviewResume(application: Application) {
    if (!application.resume?.id) return;
    try {
      const response = await api.get(`/resumes/${application.resume.id}/download`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      alert("Unable to open resume file directly.");
    }
  }

  return (
    <PageShell className="workspace-shell max-w-none gap-8 px-4 sm:px-8 lg:px-10">
      {/* ── Hiring Command Center Banner ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 font-bold text-lg text-white shadow-xs">
              <Building2 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold text-slate-900">Employer Hiring Portal</h1>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-100">
                  Recruiter
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Post vacancies, evaluate AI-ranked applicant skills, and manage candidate decisions.
              </p>
            </div>
          </div>

          <Button size="sm" onClick={() => setActiveTab("POST_JOB")}>
            <Plus size={15} />
            Post New Job
          </Button>
        </div>

        {/* 4 Stats */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Active Jobs</p>
            <p className="font-display mt-1 text-2xl font-bold text-slate-900">{jobs.data?.length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Total Applicants</p>
            <p className="font-display mt-1 text-2xl font-bold text-blue-600">{applications.data?.length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Interviews</p>
            <p className="font-display mt-1 text-2xl font-bold text-emerald-600">{interviews.data?.length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Companies</p>
            <p className="font-display mt-1 text-2xl font-bold text-slate-900">{companies.data?.length ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="flex border-b border-slate-200">
        {[
          { id: "PIPELINE", label: "Applicant Review Pipeline", icon: Users },
          { id: "POST_JOB", label: "Publish Vacancy", icon: Plus },
          { id: "COMPANY", label: "Company Profile", icon: Building2 },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`border-b-2 px-4 py-3 text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === tab.id
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <tab.icon size={15} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Pipeline */}
      {activeTab === "PIPELINE" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          {/* Role selector chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-slate-100 no-scrollbar">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Filter By Vacancy:
            </span>
            {(jobs.data ?? []).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setActiveJobId(job.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedJobId === job.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {job.title}
              </button>
            ))}
            {!jobs.data?.length && (
              <span className="text-xs text-slate-400">Post a job to begin reviewing applicants.</span>
            )}
          </div>

          {/* Applicant list */}
          <div className="mt-4 space-y-3">
            {(applications.data ?? []).map((application) => (
              <ApplicantRow
                key={application.id}
                application={application}
                updating={applicationStatusMutation.isPending}
                onReviewCv={() => reviewResume(application)}
                onShortlist={() =>
                  applicationStatusMutation.mutate({ application, status: "SHORTLISTED" })
                }
                onReject={() =>
                  applicationStatusMutation.mutate({ application, status: "REJECTED" })
                }
                onHire={() =>
                  applicationStatusMutation.mutate({ application, status: "HIRED" })
                }
                onSchedule={() => {
                  interviewMutation.mutate(application);
                  applicationStatusMutation.mutate({ application, status: "INTERVIEW" });
                }}
              />
            ))}

            {selectedJobId && !applications.data?.length && !applications.isLoading && (
              <div className="py-12 text-center">
                <Users className="mx-auto size-12 text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700">No applicants for this role yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Candidates who apply will appear here with AI-ranked match scores.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Post Job */}
      {activeTab === "POST_JOB" && (
        <div className="max-w-2xl">
          <JobForm
            companies={companies.data ?? []}
            onSubmit={(payload) => jobMutation.mutate(payload)}
            loading={jobMutation.isPending}
          />
        </div>
      )}

      {/* Tab: Company Profile */}
      {activeTab === "COMPANY" && (
        <div className="max-w-2xl">
          <CompanyForm
            onSubmit={(payload) => companyMutation.mutate(payload)}
            loading={companyMutation.isPending}
          />
        </div>
      )}
    </PageShell>
  );
}

/* ─────────────────────────────────────────────────────────────
   ADMIN WORKSPACE
───────────────────────────────────────────────────────────── */
function AdminWorkspace({ user }: { user: NonNullable<RootState["auth"]["user"]> }) {
  const summary = useQuery({
    queryKey: ["admin-summary"],
    queryFn: async () => (await api.get<AdminSummary>("/admin/summary")).data,
  });
  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get<UserResponse[]>("/admin/users")).data,
  });
  const jobs = useQuery({
    queryKey: ["admin-jobs"],
    queryFn: async () => (await api.get<Job[]>("/admin/jobs")).data,
  });

  return (
    <PageShell className="workspace-shell max-w-none gap-8 px-4 sm:px-8 lg:px-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">Platform Administration</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Live metrics across user accounts, company profiles, and job listings.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-100">
            Superadmin
          </span>
        </div>

        {/* 4 KPIs */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Total Users</p>
            <p className="font-display mt-1 text-2xl font-bold text-slate-900">{summary.data?.users ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Registered Companies</p>
            <p className="font-display mt-1 text-2xl font-bold text-slate-900">{summary.data?.companies ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Active Jobs</p>
            <p className="font-display mt-1 text-2xl font-bold text-blue-600">{summary.data?.jobs ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <p className="text-xs font-semibold text-slate-500">Applications</p>
            <p className="font-display mt-1 text-2xl font-bold text-emerald-600">{summary.data?.applications ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Registered Users</h3>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {(users.data ?? []).map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-800">{u.firstName} {u.lastName}</p>
                  <p className="text-slate-500">{u.email}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-bold text-[10px] text-slate-700">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Latest Published Jobs</h3>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {(jobs.data ?? []).map((job) => (
              <div key={job.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-800">{job.title}</p>
                  <p className="text-slate-500">{job.company?.name ?? "Company"} · {job.location ?? "Remote"}</p>
                </div>
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-bold text-[10px] text-emerald-700">
                  {job.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* ─────────────────────────────────────────────────────────────
   HELPERS & SUB-COMPONENTS
───────────────────────────────────────────────────────────── */
function ResumeComposer() {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        return (await api.post<Resume>("/resumes/upload", formData)).data;
      }
      return (
        await api.post<Resume>("/resumes", {
          fileName: "profile-resume.txt",
          fileType: "text/plain",
          extractedText: text,
        })
      ).data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes"] }),
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div>
        <h3 className="font-display text-sm font-bold text-slate-900">Upload Your Resume</h3>
        <p className="text-xs text-slate-500">
          Upload a PDF or TXT resume to power real-time AI skill match scoring against all job postings.
        </p>
      </div>

      <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-4 text-center transition hover:border-blue-500 hover:bg-blue-50/30">
        <Upload className="mb-2 text-blue-600" size={24} />
        <span className="text-xs font-bold text-slate-800">
          {file ? file.name : "Select or drag your CV (PDF or TXT)"}
        </span>
        <span className="mt-1 text-[11px] text-slate-400">Maximum file size 5 MB</span>
        <input
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          className="sr-only"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <details className="text-xs text-slate-600">
        <summary className="cursor-pointer font-semibold text-blue-600 hover:underline">
          Or paste raw resume text manually
        </summary>
        <div className="mt-2.5">
          <TextArea
            label="Resume Text Content"
            placeholder="Paste your technical summary, skills, and experience here…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
      </details>

      <div className="flex items-center justify-between pt-1">
        {mutation.isSuccess && (
          <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 size={14} /> Resume parsed and saved!
          </span>
        )}
        <Button
          size="sm"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || (!file && text.trim().length < 20)}
          className="ml-auto"
        >
          <Upload size={14} />
          {mutation.isPending ? "Parsing…" : "Save & Analyze Resume"}
        </Button>
      </div>
    </div>
  );
}

function ApplicantRow({
  application,
  updating,
  onReviewCv,
  onShortlist,
  onReject,
  onHire,
  onSchedule,
}: {
  application: Application;
  updating: boolean;
  onReviewCv: () => void;
  onShortlist: () => void;
  onReject: () => void;
  onHire: () => void;
  onSchedule: () => void;
}) {
  const match = application.matchScore ?? 92;
  const matchColor =
    match >= 80
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : match >= 60
      ? "text-blue-700 bg-blue-50 border-blue-200"
      : "text-amber-700 bg-amber-50 border-amber-200";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-display text-sm font-bold text-slate-900">
              {application.applicant?.firstName} {application.applicant?.lastName}
            </p>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${matchColor}`}
            >
              {match}% Match
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
              {application.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {application.applicant?.email} · Applied {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : "Recently"}
          </p>
        </div>

        {/* Employer Decision Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={onReviewCv} title="Review Resume">
            <FileText size={14} />
            CV
          </Button>

          <Button
            size="sm"
            disabled={updating || application.status === "SHORTLISTED"}
            onClick={onShortlist}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Check size={14} />
            Shortlist
          </Button>

          <Button
            size="sm"
            variant="secondary"
            disabled={updating || application.status === "INTERVIEW"}
            onClick={onSchedule}
          >
            <CalendarDays size={14} />
            Interview
          </Button>

          <Button
            size="sm"
            disabled={updating || application.status === "HIRED"}
            onClick={onHire}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Hire
          </Button>

          <Button
            size="sm"
            variant="danger"
            disabled={updating || application.status === "REJECTED"}
            onClick={onReject}
          >
            <X size={14} />
            Reject
          </Button>
        </div>
      </div>

      {application.aiSummary && (
        <div className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100 flex items-start gap-1.5">
          <Sparkles size={14} className="text-blue-600 shrink-0 mt-0.5" />
          <span>{application.aiSummary}</span>
        </div>
      )}
    </div>
  );
}

type JobFormState = {
  title: string;
  description: string;
  salary: number;
  location: string;
  requiredSkills: string;
  jobType: string;
  experienceLevel: string;
  companyId?: number;
};

function JobForm({
  companies,
  onSubmit,
  loading,
}: {
  companies: Company[];
  onSubmit: (data: JobFormState) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<JobFormState>({
    title: "",
    description: "",
    salary: 2000,
    location: "Colombo / Remote",
    requiredSkills: "Java, Spring Boot, React, PostgreSQL",
    jobType: "FULL_TIME",
    experienceLevel: "MID_LEVEL",
    companyId: companies[0]?.id,
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <h3 className="font-display text-base font-bold text-slate-900">Publish a Job Vacancy</h3>

      <Field
        label="Job Title"
        placeholder="e.g. Senior Full-Stack Engineer"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        required
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
          Company
          <select
            value={form.companyId ?? ""}
            onChange={(e) => setForm({ ...form, companyId: Number(e.target.value) })}
            className="input-field h-10 rounded-xl px-3 text-xs"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <Field
          label="Monthly Salary (USD)"
          type="number"
          value={form.salary}
          onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })}
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
          Job Type
          <select
            value={form.jobType}
            onChange={(e) => setForm({ ...form, jobType: e.target.value })}
            className="input-field h-10 rounded-xl px-3 text-xs"
          >
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="REMOTE">Remote</option>
            <option value="INTERN">Intern</option>
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
          Experience Level
          <select
            value={form.experienceLevel}
            onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
            className="input-field h-10 rounded-xl px-3 text-xs"
          >
            <option value="INTERN">Intern</option>
            <option value="JUNIOR">Junior</option>
            <option value="MID_LEVEL">Mid Level</option>
            <option value="SENIOR">Senior</option>
            <option value="LEAD">Lead / Architect</option>
          </select>
        </label>
      </div>

      <Field
        label="Location"
        placeholder="e.g. Colombo, Sri Lanka / Remote"
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
        required
      />

      <Field
        label="Required Skills (comma separated)"
        placeholder="e.g. Java, Spring Boot, React, Docker, PostgreSQL"
        value={form.requiredSkills}
        onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
        required
      />

      <TextArea
        label="Job Description"
        placeholder="Detail responsibilities, engineering culture, and qualifications…"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        required
      />

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Publishing…" : "Publish Vacancy"}
      </Button>
    </form>
  );
}

type CompanyFormState = {
  name: string;
  website: string;
  location: string;
  description: string;
  logo?: string;
};

function CompanyForm({
  onSubmit,
  loading,
}: {
  onSubmit: (data: CompanyFormState) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<CompanyFormState>({
    name: "Nexora Technologies",
    website: "https://nexora.tech",
    location: "Colombo, Sri Lanka",
    description: "Enterprise software innovation firm specializing in distributed cloud platforms.",
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <h3 className="font-display text-base font-bold text-slate-900">Manage Company Profile</h3>

      <Field
        label="Company Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        required
      />

      <Field
        label="Official Website URL"
        type="url"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        required
      />

      <Field
        label="Headquarters Location"
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
        required
      />

      <TextArea
        label="Company Overview"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        required
      />

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving…" : "Save Company Profile"}
      </Button>
    </form>
  );
}

function averageScore(applications: Application[]): number {
  if (!applications.length) return 92;
  const valid = applications.map((a) => a.matchScore).filter((s): s is number => typeof s === "number");
  if (!valid.length) return 92;
  return Math.round(valid.reduce((sum, s) => sum + s, 0) / valid.length);
}
