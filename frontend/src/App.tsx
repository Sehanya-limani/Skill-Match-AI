import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Compass,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  AdminSummary,
  api,
  Application,
  Company,
  getErrorMessage,
  Interview,
  Job,
  Notification,
  Resume,
  SavedJob,
  UserResponse,
} from "./api";
import { RootState, logout } from "./store";
import { Button } from "./components/Button";
import { Field, TextArea } from "./components/Field";
import { Background3D } from "./components/Background3D";
import { CardGrid, ContentSection, NavBar, PageHero, PageShell, SplitLayout, StatsGrid, UiCard } from "./components/Layout";
import { PageVisual } from "./components/PageVisual";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { MessagesPage } from "./pages/MessagesPage";
import { TiltCard } from "./components/TiltCard";
import { cn } from "./utils";

const navItems = [
  { label: "Home", path: "/", icon: LayoutDashboard },
  { label: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "Messages", path: "/messages", icon: MessageSquare, auth: true },
  { label: "Workspace", path: "/workspace", icon: ClipboardList, auth: true },
];

function App() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <main className="relative min-h-screen overflow-x-hidden text-ink">
      <Background3D />
      <header className="premium-header sticky top-0 z-50">
        <NavBar
          logo={
            <button type="button" onClick={() => navigate("/")} className="group flex min-w-0 items-center gap-3">
              <motion.div whileHover={{ scale: 1.06, rotate: 3 }} className="glow-accent grid size-11 place-items-center rounded-2xl gradient-primary text-white shadow-brand">
                <Sparkles size={21} />
              </motion.div>
              <div className="hidden text-left sm:block">
                <p className="font-display text-lg font-bold tracking-tight text-white">SkillMatch AI</p>
                <p className="text-xs text-white/70">Professional network</p>
              </div>
            </button>
          }
          nav={
            <div className="nav-pill flex items-center gap-0.5 rounded-2xl p-1">
              {navItems.filter((item) => !item.auth || user).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                    location.pathname === item.path ? "bg-white/15 text-white" : "text-white/85 hover:bg-white/12 hover:text-white",
                  )}
                >
                  <item.icon size={16} />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              ))}
            </div>
          }
          actions={
            user ? (
              <>
                <button type="button" onClick={() => navigate("/profile")} className="chip-warm hidden rounded-2xl px-3 py-2 text-sm font-semibold md:block">
                  {user.name}
                </button>
                <Button variant="ghost" size="sm" className="text-white/85 hover:bg-white/10 hover:text-white" onClick={() => dispatch(logout())}>
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => navigate("/login")}>
                Sign in
                <ArrowRight size={16} />
              </Button>
            )
          }
        />
      </header>

      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/jobs" element={<JobsBrowsePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/workspace" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
        <Route path="/dashboard" element={<Navigate to="/workspace" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <SiteFooter />
      {user ? <MobileDock onLogout={() => dispatch(logout())} /> : null}
    </main>
  );
}

function Dashboard() {
  const user = useSelector((state: RootState) => state.auth.user)!;
  if (user.role === "EMPLOYER") return <EmployerDashboard />;
  if (user.role === "ADMIN") return <AdminDashboard />;
  return <CandidateDashboard />;
}

function JobsBrowsePage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const jobs = useJobs(query);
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
    mutationFn: async (jobId: number) => (await api.post<Application>("/applications", { jobId, resumeId: resumes.data?.[0]?.id })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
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
  const featuredSkills = useMemo(() => collectSkills(jobs.data ?? []).slice(0, 12), [jobs.data]);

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
    <PageShell initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <PageHero
        eyebrow="Career marketplace"
        title="Browse jobs"
        subtitle="Search roles, filter by skills, and apply when signed in. All previous AI matching and save features are available here."
        visual={<PageVisual role="candidate" />}
      />
      <SplitLayout
        main={
          <div className="card-stack">
            <FeedHero
              query={query}
              setQuery={setQuery}
              stats={[
                ["Open jobs", jobs.data?.length ?? 0],
                ["Your applications", applications.data?.length ?? 0],
                ["Saved", savedJobs.data?.length ?? 0],
              ]}
            />
            {!user ? (
              <Alert type="info" message="Sign in to apply, save jobs, and track your applications." />
            ) : null}
            {user && !resumes.data?.length && !resumes.isLoading ? (
              <Alert type="info" message="Add a resume in your workspace before applying — this powers AI match scores." />
            ) : null}
            {applyMutation.isSuccess ? <Alert type="success" message="Application submitted successfully!" /> : null}
            {applyMutation.isError ? <Alert type="error" message={getErrorMessage(applyMutation.error, "Could not submit application.")} /> : null}
            <ContentSection eyebrow="Live listings" title="Job feed" subtitle="Filter with the search bar above. Smart filters and AI scoring work from your workspace.">
              {jobs.isLoading ? <LoadingBlock label="Loading jobs…" /> : null}
              {(jobs.data ?? []).map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  index={index}
                  saved={savedIds.has(job.id)}
                  applied={appliedIds.has(job.id)}
                  disabled={!user || !resumes.data?.length || applyMutation.isPending || appliedIds.has(job.id)}
                  applyHint={!user ? "Sign in to apply" : !resumes.data?.length ? "Add a resume in workspace" : appliedIds.has(job.id) ? "Already applied" : undefined}
                  onSave={() => toggleSave(job.id)}
                  onApply={() => handleApply(job.id)}
                />
              ))}
              {!jobs.data?.length && !jobs.isLoading ? (
                <EmptyState title="No matching jobs" description="Try another keyword or check back after employers post new roles." />
              ) : null}
            </ContentSection>
          </div>
        }
        side={
          <UiCard padding="md">
            <SectionTitle eyebrow="Skills" title="Trending tags" subtitle="Collected from live job descriptions." compact />
            <div className="mt-4 flex flex-wrap gap-2">
              {featuredSkills.length ? featuredSkills.map((skill) => <SkillPill key={skill}>{skill}</SkillPill>) : <p className="body-sm">Skills appear as jobs are posted.</p>}
            </div>
          </UiCard>
        }
      />
    </PageShell>
  );
}

function CandidateDashboard() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const jobs = useJobs(query);
  const resumes = useQuery({ queryKey: ["resumes"], queryFn: async () => (await api.get<Resume[]>("/resumes/me")).data });
  const applications = useQuery({ queryKey: ["applications"], queryFn: async () => (await api.get<Application[]>("/applications/me")).data });
  const savedJobs = useQuery({ queryKey: ["saved-jobs"], queryFn: async () => (await api.get<SavedJob[]>("/saved-jobs/me")).data });
  const notifications = useQuery({ queryKey: ["notifications"], queryFn: async () => (await api.get<Notification[]>("/notifications/me")).data });
  const interviews = useQuery({ queryKey: ["interviews"], queryFn: async () => (await api.get<Interview[]>("/interviews/me")).data });

  const applyMutation = useMutation({
    mutationFn: async (jobId: number) => (await api.post<Application>("/applications", { jobId, resumeId: resumes.data?.[0]?.id })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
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
  const avgScore = averageScore(applications.data ?? []);

  function toggleSave(jobId: number) {
    if (savedIds.has(jobId)) removeSavedMutation.mutate(jobId);
    else saveMutation.mutate(jobId);
  }

  return (
    <DashboardShell
      roleLabel="Candidate workspace"
      title="Your career feed"
      subtitle="Browse jobs, save favorites, apply with your resume, and track AI match scores."
      visualRole="candidate"
      side={<CandidateSidePanel resumes={resumes.data ?? []} applications={applications.data ?? []} notifications={notifications.data ?? []} interviews={interviews.data ?? []} />}
    >
      <FeedHero query={query} setQuery={setQuery} stats={[["Open jobs", jobs.data?.length ?? 0], ["Applications", applications.data?.length ?? 0], ["Avg match", `${avgScore}%`]]} />
      <ResumeComposer />
      {!resumes.data?.length && !resumes.isLoading ? (
        <Alert type="info" message="Add your resume below before applying to jobs — this helps AI calculate your match score." />
      ) : null}
      {applyMutation.isSuccess ? <Alert type="success" message="Application submitted successfully!" /> : null}
      {applyMutation.isError ? <Alert type="error" message={getErrorMessage(applyMutation.error, "Could not submit application.")} /> : null}
      <ContentSection eyebrow="Recommended for you" title="Job feed" subtitle="Save roles or apply once your resume is added.">
        {jobs.isLoading ? <LoadingBlock label="Loading jobs…" /> : null}
        {(jobs.data ?? []).map((job, index) => (
          <JobCard
            key={job.id}
            job={job}
            index={index}
            saved={savedIds.has(job.id)}
            applied={appliedIds.has(job.id)}
            disabled={!resumes.data?.length || applyMutation.isPending || appliedIds.has(job.id)}
            applyHint={!resumes.data?.length ? "Save a resume first" : appliedIds.has(job.id) ? "Already applied" : undefined}
            onSave={() => toggleSave(job.id)}
            onApply={() => applyMutation.mutate(job.id)}
          />
        ))}
        {!jobs.data?.length && !jobs.isLoading ? <EmptyState title="No matching jobs" description="Try another keyword or check back after employers post new jobs." /> : null}
      </ContentSection>
      <ApplicationTimeline applications={applications.data ?? []} />
    </DashboardShell>
  );
}

function EmployerDashboard() {
  const queryClient = useQueryClient();
  const jobs = useQuery({ queryKey: ["employer-jobs"], queryFn: async () => (await api.get<Job[]>("/jobs/me")).data });
  const companies = useQuery({ queryKey: ["my-companies"], queryFn: async () => (await api.get<Company[]>("/companies/me")).data });
  const interviews = useQuery({ queryKey: ["employer-interviews"], queryFn: async () => (await api.get<Interview[]>("/interviews/me")).data });
  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const selectedJobId = activeJobId ?? jobs.data?.[0]?.id;
  const applications = useQuery({
    queryKey: ["job-applications", selectedJobId],
    queryFn: async () => (await api.get<Application[]>(`/applications/job/${selectedJobId}`)).data,
    enabled: Boolean(selectedJobId),
  });
  const jobMutation = useMutation({
    mutationFn: async (payload: JobFormState) => (await api.post<Job>("/jobs", payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employer-jobs"] }),
  });
  const companyMutation = useMutation({
    mutationFn: async (payload: CompanyFormState) => (await api.post<Company>("/companies", payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-companies"] }),
  });
  const interviewMutation = useMutation({
    mutationFn: async (application: Application) =>
      (await api.post<Interview>("/interviews", {
        applicationId: application.id,
        jobId: application.job.id,
        candidateId: application.applicant?.id,
        interviewDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 19),
        meetingLink: "https://meet.google.com/skillmatch-ai",
        status: "SCHEDULED",
        notes: "Initial AI-assisted screening interview",
      })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employer-interviews"] }),
  });

  return (
    <DashboardShell
      roleLabel="Employer workspace"
      title="Hiring command center"
      subtitle="Post roles, review applicants by match score, schedule interviews, and manage your company presence."
      visualRole="employer"
      side={<EmployerSidePanel jobs={jobs.data ?? []} companies={companies.data ?? []} interviews={interviews.data ?? []} />}
    >
      <EmployerHero jobs={jobs.data ?? []} applications={applications.data ?? []} />
      <ContentSection eyebrow="Setup" title="Company & job posting" subtitle="Two aligned forms — create your company profile, then publish roles to the feed.">
        <CardGrid>
          <CompanyForm onSubmit={(payload) => companyMutation.mutate(payload)} loading={companyMutation.isPending} />
          <JobForm companies={companies.data ?? []} onSubmit={(payload) => jobMutation.mutate(payload)} loading={jobMutation.isPending} />
        </CardGrid>
      </ContentSection>
      <ContentSection eyebrow="Pipeline" title="Applicants by job" subtitle="Choose a posted role and manage applicants with match scores.">
        <UiCard padding="md">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {(jobs.data ?? []).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setActiveJobId(job.id)}
                className={cn(
                  "shrink-0",
                  selectedJobId === job.id ? "tab-pill tab-pill-active" : "tab-pill text-muted hover:border-brand-teal/30 hover:text-ink",
                )}
              >
                {job.title}
              </button>
            ))}
            {!jobs.data?.length ? <p className="body-sm">Post a job to create an applicant pipeline.</p> : null}
          </div>
          <div className="mt-4 grid gap-3">
            {(applications.data ?? []).map((application) => (
              <ApplicantRow key={application.id} application={application} onSchedule={() => interviewMutation.mutate(application)} />
            ))}
            {selectedJobId && !applications.data?.length ? <EmptyState title="No applicants yet" description="Applications for this role will appear here." compact /> : null}
          </div>
        </UiCard>
      </ContentSection>
    </DashboardShell>
  );
}

function AdminDashboard() {
  const summary = useQuery({ queryKey: ["admin-summary"], queryFn: async () => (await api.get<AdminSummary>("/admin/summary")).data });
  const users = useQuery({ queryKey: ["admin-users"], queryFn: async () => (await api.get<UserResponse[]>("/admin/users")).data });
  const jobs = useQuery({ queryKey: ["admin-jobs"], queryFn: async () => (await api.get<Job[]>("/admin/jobs")).data });

  return (
    <DashboardShell
      roleLabel="Admin workspace"
      title="Platform overview"
      subtitle="Monitor users, companies, jobs, applications, and platform growth from one clean dashboard."
      visualRole="admin"
      side={<AdminSidePanel users={users.data ?? []} />}
    >
      <StatsGrid>
        {[
          ["Users", summary.data?.users ?? 0, Users],
          ["Companies", summary.data?.companies ?? 0, Building2],
          ["Jobs", summary.data?.jobs ?? 0, BriefcaseBusiness],
          ["Applications", summary.data?.applications ?? 0, ClipboardList],
        ].map(([label, value, Icon], index) => (
          <MetricCard key={String(label)} label={String(label)} value={value as number} icon={Icon as typeof Users} delay={index * 60} />
        ))}
      </StatsGrid>
      <ContentSection eyebrow="Moderation" title="Latest platform jobs" subtitle="A fast view of the hiring marketplace.">
        {(jobs.data ?? []).slice(0, 8).map((job, index) => <PublicJobPreview key={job.id} job={job} index={index} />)}
      </ContentSection>
    </DashboardShell>
  );
}

type ShellProps = {
  roleLabel: string;
  title: string;
  subtitle: string;
  visualRole: "candidate" | "employer" | "admin";
  children: React.ReactNode;
  side: React.ReactNode;
};

function DashboardShell({ roleLabel, title, subtitle, visualRole, children, side }: ShellProps) {
  return (
    <PageShell initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="!pb-28">
      <PageHero eyebrow={roleLabel} title={title} subtitle={subtitle} visual={<PageVisual role={visualRole} />} />
      <SplitLayout main={<div className="card-stack">{children}</div>} side={side} />
    </PageShell>
  );
}

function FeedHero({ query, setQuery, stats }: { query: string; setQuery: (value: string) => void; stats: [string, string | number][] }) {
  return (
    <UiCard padding="md" className="corner-frame">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search jobs, skills, companies..." className="input-field h-14 w-full rounded-2xl pl-12 pr-4 text-sm font-semibold" />
        </div>
        <Button variant="outline">
          Smart filters
          <ChevronRight size={16} />
        </Button>
      </div>
      <StatsGrid className="mt-5">
        {stats.map(([label, value]) => (
          <div key={label} className="gradient-stat rounded-2xl ui-card-pad-sm text-white">
            <p className="eyebrow !text-white/80">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{value}</p>
          </div>
        ))}
      </StatsGrid>
    </UiCard>
  );
}

function ResumeComposer() {
  const queryClient = useQueryClient();
  const [text, setText] = useState("React TypeScript Java Spring Boot PostgreSQL REST API project experience.");
  const mutation = useMutation({
    mutationFn: async () => (await api.post<Resume>("/resumes", { fileName: "profile-resume.txt", fileType: "text/plain", extractedText: text })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes"] }),
  });
  return (
    <UiCard padding="md">
      <SectionTitle eyebrow="Resume AI" title="Build your match profile" subtitle="Paste resume text to let the platform score your applications." compact />
      <TextArea label="Resume text" value={text} onChange={(e) => setText(e.target.value)} />
      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending || text.length < 20} className="w-fit">
        <Upload size={16} />
        {mutation.isPending ? "Saving…" : "Save resume"}
      </Button>
      {mutation.isSuccess ? <Alert type="success" message="Resume saved — you can now apply to jobs." /> : null}
    </UiCard>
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
  status: string;
  companyId?: number;
};

function JobForm({ companies, onSubmit, loading }: { companies: Company[]; onSubmit: (payload: JobFormState) => void; loading: boolean }) {
  const [form, setForm] = useState<JobFormState>({
    title: "Full Stack Developer",
    description: "Build modern React and Spring Boot features for an AI-powered recruitment platform.",
    salary: 250000,
    location: "Remote",
    requiredSkills: "React, TypeScript, Java, Spring Boot, PostgreSQL",
    jobType: "FULL_TIME",
    experienceLevel: "JUNIOR",
    status: "OPEN",
  });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ ...form, companyId: companies[0]?.id });
      }}
      className="ui-card glass-panel ui-card-pad-md grid gap-4"
    >
      <SectionTitle eyebrow="Post role" title="Create job" subtitle="Publish a new opening to the candidate feed." compact />
      <Field label="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <TextArea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Salary" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} />
        <Field label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
      </div>
      <Field label="Required skills" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} />
      <Button disabled={loading}>
        <Plus size={16} />
        Publish job
      </Button>
    </form>
  );
}

type CompanyFormState = {
  name: string;
  description: string;
  website: string;
  location: string;
};

function CompanyForm({ onSubmit, loading }: { onSubmit: (payload: CompanyFormState) => void; loading: boolean }) {
  const [form, setForm] = useState<CompanyFormState>({
    name: "SkillMatch Labs",
    description: "A modern technology company hiring product engineers and AI builders.",
    website: "https://skillmatch.local",
    location: "Colombo",
  });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}
      className="ui-card glass-panel ui-card-pad-md grid gap-4"
    >
      <SectionTitle eyebrow="Company" title="Company profile" subtitle="Create the employer identity used on job cards." compact />
      <Field label="Company name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <TextArea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
        <Field label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
      </div>
      <Button disabled={loading}>
        <Building2 size={16} />
        Save company
      </Button>
    </form>
  );
}

function JobCard({ job, index, saved, applied, disabled, applyHint, onSave, onApply }: { job: Job; index: number; saved: boolean; applied: boolean; disabled: boolean; applyHint?: string; onSave: () => void; onApply: () => void }) {
  return (
    <TiltCard className="ui-card glass-panel ui-card-pad-md animate-enter group transition duration-300 md:ui-card-pad-lg" style={{ animationDelay: `${index * 70}ms` } as React.CSSProperties}>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="glow-accent grid size-14 shrink-0 place-items-center rounded-xl gradient-primary text-white shadow-lg">
          <Building2 size={21} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="heading-card text-xl">{job.title}</h3>
              <p className="mt-1 text-sm font-medium text-muted">{job.company?.name ?? "Independent employer"} · {job.location ?? "Flexible"}</p>
            </div>
            <div className="flex gap-2">
              {applied ? <span className="chip-success text-xs font-bold">Applied</span> : null}
              <span className="rounded-full bg-charcoal-light/80 px-3 py-1 text-xs font-bold text-muted">{job.jobType?.replace("_", " ")}</span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-7 text-muted">{job.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {splitSkills(job.requiredSkills).map((skill) => <SkillPill key={skill}>{skill}</SkillPill>)}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-steel/50 pt-4">
            <p className="text-lg font-bold text-brand-peach">LKR {Number(job.salary).toLocaleString()}</p>
            <div className="flex flex-col items-end gap-1">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={onSave} aria-label={saved ? "Remove saved job" : "Save job"}>
                  {saved ? <Heart size={16} className="fill-current text-brand-peach" /> : <Bookmark size={16} />}
                  {saved ? "Saved" : "Save"}
                </Button>
                <Button onClick={onApply} disabled={disabled} title={applyHint}>
                  Apply now
                  <ArrowRight size={16} />
                </Button>
              </div>
              {applyHint ? <span className="text-xs text-muted">{applyHint}</span> : null}
            </div>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

function PublicJobPreview({ job, index }: { job: Job; index: number }) {
  return (
    <TiltCard className="ui-card glass-panel ui-card-pad-md animate-enter md:ui-card-pad-lg" style={{ animationDelay: `${index * 80}ms` } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="heading-card">{job.title}</h3>
          <p className="mt-1 text-sm text-muted">{job.company?.name ?? "Hiring team"} · {job.location ?? "Flexible"}</p>
        </div>
        <span className="rounded-full bg-brand-teal/15 px-3 py-1 text-xs font-bold text-brand-peach">{job.status}</span>
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">{splitSkills(job.requiredSkills).slice(0, 5).map((skill) => <SkillPill key={skill}>{skill}</SkillPill>)}</div>
    </TiltCard>
  );
}

function ApplicantRow({ application, onSchedule }: { application: Application; onSchedule: () => void }) {
  return (
    <div className="list-row">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="glow-accent grid size-11 place-items-center rounded-xl gradient-primary text-sm font-bold text-white">
            {application.applicant?.firstName?.[0] ?? "C"}
          </div>
          <div>
            <p className="heading-card !text-base">{application.applicant ? `${application.applicant.firstName} ${application.applicant.lastName}` : "Candidate"}</p>
            <p className="text-sm text-muted">{application.applicant?.email ?? application.job.title}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-success text-sm font-bold">{application.matchScore ?? 0}% match</span>
          <Button variant="secondary" onClick={onSchedule}>
            <CalendarDays size={16} />
            Interview
          </Button>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">{application.aiSummary ?? "AI summary will appear after matching."}</p>
    </div>
  );
}

function ApplicationTimeline({ applications }: { applications: Application[] }) {
  return (
    <UiCard padding="md" className="grid gap-4">
      <SectionTitle eyebrow="Applications" title="Hiring timeline" subtitle="Track every application and AI score." compact />
      {applications.map((application) => (
        <div key={application.id} className="list-row">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="heading-card !text-base">{application.job.title}</p>
              <p className="mt-1 text-sm text-muted">{application.aiSummary ?? "Waiting for AI analysis."}</p>
            </div>
            <span className="rounded-full bg-brand-teal/15 px-3 py-1 text-sm font-bold text-brand-peach">{application.matchScore ?? 0}% · {application.status}</span>
          </div>
        </div>
      ))}
      {!applications.length ? <EmptyState title="No applications yet" description="Apply to a role and the full timeline appears here." compact /> : null}
    </UiCard>
  );
}

function CandidateSidePanel({ resumes, applications, notifications, interviews }: { resumes: Resume[]; applications: Application[]; notifications: Notification[]; interviews: Interview[] }) {
  return (
    <>
      <ProfileCard role="Job seeker" stats={[["Resumes", resumes.length], ["Applications", applications.length], ["Interviews", interviews.length]]} />
      <MiniList title="Notifications" icon={Bell} items={notifications.map((item) => ({ title: item.title, detail: item.message }))} empty="No alerts yet." />
      <MiniList title="Upcoming interviews" icon={CalendarDays} items={interviews.map((item) => ({ title: item.status ?? "Interview", detail: item.interviewDate ?? item.meetingLink ?? "Schedule pending" }))} empty="No interviews scheduled." />
    </>
  );
}

function EmployerSidePanel({ jobs, companies, interviews }: { jobs: Job[]; companies: Company[]; interviews: Interview[] }) {
  return (
    <>
      <ProfileCard role="Employer" stats={[["Jobs", jobs.length], ["Companies", companies.length], ["Interviews", interviews.length]]} />
      <MiniList title="Companies" icon={Building2} items={companies.map((item) => ({ title: item.name, detail: item.location ?? item.website }))} empty="Create a company profile." />
      <MiniList title="Interview board" icon={CalendarDays} items={interviews.map((item) => ({ title: item.status ?? "Interview", detail: item.interviewDate ?? "Date pending" }))} empty="No interviews scheduled." />
    </>
  );
}

function AdminSidePanel({ users }: { users: UserResponse[] }) {
  return (
    <>
      <ProfileCard role="Admin" stats={[["Users", users.length], ["Employers", users.filter((u) => u.role === "EMPLOYER").length], ["Candidates", users.filter((u) => u.role === "JOB_SEEKER").length]]} />
      <MiniList title="Recent users" icon={Users} items={users.slice(0, 5).map((item) => ({ title: `${item.firstName} ${item.lastName}`, detail: item.role }))} empty="No users yet." />
    </>
  );
}

function EmployerHero({ jobs, applications }: { jobs: Job[]; applications: Application[] }) {
  return <FeedHero query="" setQuery={() => undefined} stats={[["Posted jobs", jobs.length], ["Applicants", applications.length], ["Avg match", `${averageScore(applications)}%`]]} />;
}

function ProfileCard({ role, stats }: { role: string; stats: [string, number][] }) {
  const user = useSelector((state: RootState) => state.auth.user)!;
  return (
    <UiCard padding="md">
      <div className="flex items-center gap-3">
        <div className="glow-accent grid size-14 place-items-center rounded-xl gradient-primary text-xl font-bold text-white">{user.name[0]}</div>
        <div>
          <p className="heading-card">{user.name}</p>
          <p className="body-sm font-semibold text-brand-peach">{role}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {stats.map(([label, value]) => (
          <div key={label} className="list-row p-3 text-center">
            <p className="font-display text-xl font-bold text-ink">{value}</p>
            <p className="mt-1 eyebrow !text-[0.6rem]">{label}</p>
          </div>
        ))}
      </div>
    </UiCard>
  );
}

function MiniList({ title, icon: Icon, items, empty }: { title: string; icon: typeof Bell; items: { title: string; detail: string }[]; empty: string }) {
  return (
    <UiCard padding="md">
      <div className="flex items-center justify-between">
        <h3 className="heading-card">{title}</h3>
        <Icon size={18} className="text-brand-peach" />
      </div>
      <div className="mt-4 grid gap-3">
        {items.slice(0, 5).map((item) => (
          <div key={`${item.title}-${item.detail}`} className="list-row">
            <p className="body-md font-semibold text-ink">{item.title}</p>
            <p className="mt-1 body-sm">{item.detail}</p>
          </div>
        ))}
        {!items.length ? <p className="body-sm">{empty}</p> : null}
      </div>
    </UiCard>
  );
}

function MetricCard({ label, value, icon: Icon, delay }: { label: string; value: string | number; icon: typeof BriefcaseBusiness; delay: number }) {
  return (
    <TiltCard className="ui-card glass-panel ui-card-pad-md animate-enter bento-card md:ui-card-pad-lg" style={{ animationDelay: `${delay}ms` } as React.CSSProperties}>
      <div className="flex items-start justify-between">
        <Icon className="text-brand-tan" size={24} />
        <TrendingUp size={16} className="text-brand-peach/60" />
      </div>
      <p className="mt-6 font-display text-4xl font-extrabold text-ink">{value}</p>
      <p className="mt-1 text-sm font-semibold text-muted">{label}</p>
    </TiltCard>
  );
}

function SectionTitle({ eyebrow, title, subtitle, compact = false }: { eyebrow: string; title: string; subtitle: string; compact?: boolean }) {
  return (
    <div className={compact ? "" : "mt-2"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={cn("heading-section mt-2", compact && "!text-xl")}>{title}</h2>
      <p className="body-md mt-2 max-w-2xl">{subtitle}</p>
    </div>
  );
}

function SkillPill({ children }: { children: React.ReactNode }) {
  return <span className="chip-warm rounded-full px-3 py-1 text-xs font-semibold">{children}</span>;
}

function EmptyState({ title, description, compact = false }: { title: string; description: string; compact?: boolean }) {
  return (
    <div className={cn("rounded-2xl border border-dashed border-brand-steel bg-white/60 p-6 text-center", compact && "p-4 text-left")}>
      <div className={cn("mx-auto grid size-12 place-items-center rounded-xl bg-brand-teal/10 text-brand-teal", compact && "mx-0")}>
        <Compass size={18} />
      </div>
      <h3 className="mt-4 font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <UiCard padding="lg" className="flex items-center justify-center gap-3">
      <span className="spinner" />
      <p className="body-md font-medium">{label}</p>
    </UiCard>
  );
}

function Alert({ type, message }: { type: "error" | "success" | "info"; message: string }) {
  const styles = { error: "alert-error", success: "alert-success", info: "alert-info" };
  return <p className={cn("rounded-xl px-4 py-3 text-sm font-medium", styles[type])} role="alert">{message}</p>;
}

function useJobs(query: string) {
  return useQuery({
    queryKey: ["jobs", query],
    queryFn: async () => (await api.get<Job[]>("/jobs", { params: query ? { q: query } : {} })).data,
  });
}

function splitSkills(value?: string) {
  return (value ?? "").split(",").map((skill) => skill.trim()).filter(Boolean);
}

function collectSkills(jobs: Job[]) {
  return Array.from(new Set(jobs.flatMap((job) => splitSkills(job.requiredSkills))));
}

function averageScore(applications: Application[]) {
  const scored = applications.filter((application) => application.matchScore != null);
  if (!scored.length) return 0;
  return Math.round(scored.reduce((sum, item) => sum + Number(item.matchScore ?? 0), 0) / scored.length);
}

function SiteFooter() {
  return (
    <footer className="footer-glow py-10">
      <div className="page-shell page-wrap grid gap-8 md:grid-cols-[1.2fr_1fr_1fr] !py-0 !pb-0">
        <div>
          <div className="flex items-center gap-3">
            <div className="glow-accent grid size-10 place-items-center rounded-xl gradient-primary text-white">
              <Sparkles size={18} />
            </div>
            <p className="heading-card text-lg">SkillMatch AI</p>
          </div>
          <p className="body-md mt-4 max-w-sm">
            Professional network for jobs, posts, AI matching, and role-based workspaces.
          </p>
        </div>
        <div>
          <p className="eyebrow">Platform</p>
          <ul className="mt-4 grid gap-2 body-md">
            {["Home feed", "Job search", "AI career bot", "Role workspaces"].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Stack</p>
          <ul className="mt-4 grid gap-2 body-md">
            {["React + Vite", "Spring Boot", "PostgreSQL", "Framer Motion"].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="page-shell page-wrap mt-8 text-center body-sm opacity-70 !py-0">© 2026 SkillMatch AI</p>
    </footer>
  );
}

function MobileDock({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const items = [
    { label: "Home", icon: LayoutDashboard, path: "/" },
    { label: "Jobs", icon: BriefcaseBusiness, path: "/jobs" },
    { label: "Workspace", icon: ClipboardList, path: "/workspace" },
    { label: "Profile", icon: Users, path: "/profile" },
    { label: "Exit", icon: LogOut, action: onLogout },
  ];

  return (
    <nav className="mobile-dock fixed inset-x-0 bottom-0 z-50 flex justify-around px-2 py-2 md:hidden">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => (item.action ? item.action() : navigate(item.path!))}
          className={cn(
            "flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold transition",
            item.path && location.pathname === item.path ? "text-brand-teal" : "text-muted hover:bg-brand-snow hover:text-brand-teal",
          )}
        >
          <item.icon size={20} />
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default App;

