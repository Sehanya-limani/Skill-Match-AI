import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Search,
  Building2,
  MapPin,
  Heart,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  FileText,
  Clock,
  Layers,
} from "lucide-react";
import { api, Application, Job, Resume, SavedJob, getErrorMessage } from "../api";
import { RootState } from "../store";
import { Button } from "../components/Button";
import { PageShell } from "../components/Layout";

function splitSkills(value?: string) {
  return (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export function JobsPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialQuery = queryParams.get("q") ?? "";

  const queryClient = useQueryClient();
  const [query, setQuery] = useState(initialQuery);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [filterType, setFilterType] = useState<string>("ALL");

  const jobs = useQuery({
    queryKey: ["jobs", query],
    queryFn: async () => (await api.get<Job[]>("/jobs", { params: query ? { q: query } : {} })).data,
  });

  const resumes = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => (await api.get<Resume[]>("/resumes/me")).data,
    enabled: Boolean(user),
  });

  const applications = useQuery({
    queryKey: ["applications"],
    queryFn: async () => (await api.get<Application[]>("/applications/me")).data,
    enabled: Boolean(user),
  });

  const savedJobs = useQuery({
    queryKey: ["saved-jobs"],
    queryFn: async () => (await api.get<SavedJob[]>("/saved-jobs/me")).data,
    enabled: Boolean(user),
  });

  const applyMutation = useMutation({
    mutationFn: async (jobId: number) =>
      (await api.post<Application>("/applications", { jobId, resumeId: resumes.data?.[0]?.id })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (jobId: number) => (await api.post<SavedJob>(`/saved-jobs/${jobId}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-jobs"] }),
  });

  const removeSavedMutation = useMutation({
    mutationFn: async (jobId: number) => (await api.delete(`/saved-jobs/${jobId}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-jobs"] }),
  });

  const savedIds = new Set((savedJobs.data ?? []).map((item) => item.job.id));
  const appliedIds = new Set((applications.data ?? []).map((item) => item.job.id));

  // Filter jobs by selected jobType
  const filteredJobs = useMemo(() => {
    const list = jobs.data ?? [];
    if (filterType === "ALL") return list;
    return list.filter((j) => j.jobType === filterType);
  }, [jobs.data, filterType]);

  // Selected job for right-pane detail view
  const activeJob = useMemo(() => {
    if (!filteredJobs.length) return null;
    if (selectedJobId) {
      const found = filteredJobs.find((j) => j.id === selectedJobId);
      if (found) return found;
    }
    return filteredJobs[0];
  }, [filteredJobs, selectedJobId]);

  function toggleSave(jobId: number) {
    if (!user) {
      navigate("/login");
      return;
    }
    if (savedIds.has(jobId)) removeSavedMutation.mutate(jobId);
    else saveMutation.mutate(jobId);
  }

  function handleApply(jobId: number) {
    if (!user) {
      navigate("/login");
      return;
    }
    applyMutation.mutate(jobId);
  }

  return (
    <PageShell className="gap-6">
      {/* ── Search & Filter Control Bar ── */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by job title, tech stack, or employer (e.g. React, Spring Boot, DevOps)..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>

          {/* Job Type Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "All Types" },
              { id: "FULL_TIME", label: "Full Time" },
              { id: "PART_TIME", label: "Part Time" },
              { id: "REMOTE", label: "Remote" },
              { id: "CONTRACT", label: "Contract" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filterType === tab.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Informative Guidance Banners */}
        {!user && (
          <div className="mt-3.5 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-800 flex flex-wrap items-center justify-between gap-2">
            <span>Sign in to save roles, parse your resume, and see real-time AI skill match scores.</span>
            <Link to="/login" className="font-bold underline">
              Sign In to SkillMatch
            </Link>
          </div>
        )}
        {user && !resumes.data?.length && !resumes.isLoading && (
          <div className="mt-3.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-800 flex flex-wrap items-center justify-between gap-2">
            <span>You haven't added a CV yet. Add your resume in the Workspace to calculate AI match scores for jobs.</span>
            <Link to="/workspace" className="font-bold underline">
              Upload Resume →
            </Link>
          </div>
        )}
      </div>

      {/* ── Two-Pane Modern SaaS Job Board ── */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Job Cards List */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {filteredJobs.length} {filteredJobs.length === 1 ? "Job Position" : "Job Positions"} Available
            </p>
          </div>

          {jobs.isLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
              Loading open positions…
            </div>
          ) : null}

          {filteredJobs.map((job) => {
            const isSelected = activeJob?.id === job.id;
            const isSaved = savedIds.has(job.id);
            const isApplied = appliedIds.has(job.id);

            return (
              <div
                key={job.id}
                onClick={() => setSelectedJobId(job.id)}
                className={`cursor-pointer rounded-xl border p-4 transition-all duration-150 ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/30 shadow-xs ring-1 ring-blue-600/30"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-bold text-xs text-slate-700">
                      {job.company?.name?.[0] ?? "J"}
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900 line-clamp-1">{job.title}</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{job.company?.name ?? "Engineering Team"}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSave(job.id);
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 transition"
                    title={isSaved ? "Remove from saved" : "Save job"}
                  >
                    <Heart size={16} className={isSaved ? "fill-red-500 text-red-500" : ""} />
                  </button>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <MapPin size={12} className="text-slate-400" /> {job.location ?? "Remote"}
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-slate-900">
                    LKR {Number(job.salary).toLocaleString()}
                  </span>
                  {isApplied && (
                    <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                      Applied
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-1">
                  {splitSkills(job.requiredSkills).slice(0, 3).map((skill) => (
                    <span key={skill} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {skill}
                    </span>
                  ))}
                  {splitSkills(job.requiredSkills).length > 3 && (
                    <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-400">
                      +{splitSkills(job.requiredSkills).length - 3}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {!filteredJobs.length && !jobs.isLoading && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-bold text-slate-700">No matching jobs found</p>
              <p className="text-xs text-slate-400 mt-1">Try modifying your search terms or clearing the type filter.</p>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Selected Job Details Pane */}
        <div className="lg:col-span-7 sticky top-20">
          {activeJob ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              {/* Header Details */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-slate-900">{activeJob.title}</h2>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-100">
                      {activeJob.jobType?.replace("_", " ")}
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-slate-600 flex items-center gap-2">
                    <Building2 size={14} className="text-slate-400" />
                    <span>{activeJob.company?.name ?? "Engineering Team"}</span>
                    <span>•</span>
                    <MapPin size={14} className="text-slate-400" />
                    <span>{activeJob.location ?? "Remote"}</span>
                  </p>

                  <p className="mt-2.5 text-lg font-bold text-blue-600">
                    LKR {Number(activeJob.salary).toLocaleString()} <span className="text-xs font-normal text-slate-500">/ annual package</span>
                  </p>
                </div>

                {/* Apply and Save Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => toggleSave(activeJob.id)}
                    aria-label="Save job"
                  >
                    <Heart size={15} className={savedIds.has(activeJob.id) ? "fill-red-500 text-red-500" : ""} />
                    <span>{savedIds.has(activeJob.id) ? "Saved" : "Save"}</span>
                  </Button>

                  <Button
                    size="md"
                    disabled={
                      !user ||
                      !resumes.data?.length ||
                      applyMutation.isPending ||
                      appliedIds.has(activeJob.id)
                    }
                    onClick={() => handleApply(activeJob.id)}
                  >
                    {appliedIds.has(activeJob.id) ? (
                      <>
                        <CheckCircle2 size={16} /> Applied
                      </>
                    ) : (
                      <>
                        Apply Now
                        <ArrowRight size={15} />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Status messages */}
              {applyMutation.isSuccess && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                  Application successfully submitted! The employer will review your profile and AI match summary.
                </div>
              )}
              {applyMutation.isError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {getErrorMessage(applyMutation.error, "Could not submit application.")}
                </div>
              )}

              {/* Candidate AI Matching Indicator */}
              {user && resumes.data?.length ? (
                <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/40 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-blue-600" /> AI Resume Match Ready
                    </span>
                    <span className="font-semibold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded text-[11px]">
                      {resumes.data[0].fileName}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    When you click "Apply Now", our matching engine calculates the skill alignment between your resume and this job posting.
                  </p>
                </div>
              ) : null}

              {/* Job Description */}
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Job Description
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {activeJob.description}
                </p>
              </div>

              {/* Required Technical Skills */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Required Technologies & Skills
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {splitSkills(activeJob.requiredSkills).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      <CheckCircle2 size={12} className="text-blue-600" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-400">
              Select an open role from the list to view its complete job description.
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
