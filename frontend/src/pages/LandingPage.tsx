import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  ShieldCheck,
  Search,
  Sparkles,
  MapPin,
  FileCheck2,
  Brain,
  CalendarCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { api, Company, Job } from "../api";
import { CareerBot } from "../components/ai/CareerBot";
import { Button } from "../components/Button";
import { ProfileMiniCard, SocialFeed } from "../components/feed/SocialFeed";
import { PageShell } from "../components/Layout";

function collectSkills(jobs: Job[]) {
  return Array.from(
    new Set(
      jobs.flatMap((job) =>
        (job.requiredSkills ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ),
  );
}

export function LandingPage() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState("");
  const jobs = useQuery({
    queryKey: ["public-jobs"],
    queryFn: async () => (await api.get<Job[]>("/jobs")).data,
  });
  const companies = useQuery({
    queryKey: ["public-companies"],
    queryFn: async () => (await api.get<Company[]>("/companies")).data,
  });
  const skills = useMemo(() => collectSkills(jobs.data ?? []).slice(0, 10), [jobs.data]);

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate("/jobs");
    }
  }

  return (
    <PageShell className="landing-shell max-w-none gap-0 px-0 py-0">
      {/* ── Main Hero Section ── */}
      <section className="product-hero product-hero-grid min-h-[calc(100vh-4rem)] overflow-hidden shadow-2xl shadow-slate-950/15">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Copy */}
          <div className="space-y-5 p-7 sm:p-12 lg:col-span-7 lg:pr-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-violet-100">
              <Sparkles size={13} className="text-violet-200" />
              AI-powered career intelligence
            </div>

            <h1 className="font-display max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Find Your Perfect Career Match with AI.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200">
              Discover opportunities that match your skills, experience and ambitions. Let AI help you build a smarter career journey.
            </p>

            {/* Quick Job Search Bar */}
            <form onSubmit={handleHeroSearch} className="pt-2 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Role, tech stack, or skill (e.g. React, Spring Boot, DevOps)..."
                  className="h-12 w-full rounded-xl border border-white/20 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-lg shadow-slate-950/10 focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-300/25 transition"
                />
              </div>
              <Button type="submit" size="md" className="shrink-0">
                Search Jobs
                <ArrowRight size={15} />
              </Button>
            </form>

            {/* Value Checkpoints */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm font-medium text-slate-200">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-violet-200" /> Free for job seekers
              </span>
              <span className="flex items-center gap-1.5">
                <Brain size={16} className="text-violet-200" /> Transparent AI matching
              </span>
              <Link to="/workspace" className="text-blue-600 hover:underline font-semibold">
                Looking to hire? Post a job →
              </Link>
            </div>
          </div>

          {/* Human, professional image keeps the product grounded in real hiring. */}
          <div className="relative hidden min-h-full overflow-hidden lg:col-span-5 lg:block">
            <img
              src="/images/skillmatch-team-hero.png"
              alt="Software professionals collaborating at work"
              className="h-full min-h-[430px] w-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#123b5b]/55 via-transparent to-transparent" />
            <div className="absolute bottom-7 left-7 rounded-2xl border border-white/20 bg-slate-950/35 px-4 py-3 text-white shadow-lg backdrop-blur-md">
              <p className="text-sm font-bold">Opportunity, made clearer.</p>
              <p className="mt-0.5 text-xs text-slate-200">Skills-first matching for modern teams</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Key Statistics Strip ── */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Roles", value: "1,200+", hint: "Software, Cloud & AI" },
          { label: "Match Precision", value: "94%", hint: "Skill Overlap Accuracy" },
          { label: "Partner Companies", value: "450+", hint: "Startups & Enterprises" },
          { label: "Average Response", value: "< 48h", hint: "Direct Hiring Feedback" },
        ].map((item) => (
          <div key={item.label} className="product-card rounded-2xl p-5 text-center transition duration-200 hover:-translate-y-0.5">
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0f2744]">{item.value}</p>
            <p className="mt-1 text-xs font-bold text-slate-700 uppercase tracking-wider">{item.label}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{item.hint}</p>
          </div>
        ))}
      </section>

      {/* ── 3 Value Pillars ── */}
      <section id="how-it-works" className="space-y-4 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto">
          <p className="section-eyebrow text-xs font-bold uppercase">How SkillMatch works</p>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#0f2744]">
            Built for meaningful career moves
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: FileCheck2,
              title: "1. Upload Your Resume",
              text: "Upload your CV in PDF or TXT. Our system automatically extracts your technical skills, experience level, and certifications.",
              color: "text-blue-600 bg-blue-50 border-blue-100",
            },
            {
              icon: Brain,
              title: "2. Real-Time AI Match Scoring",
              text: "Every opening is compared against your parsed skills. See your transparent match score (e.g. 94%) before applying.",
              color: "text-indigo-600 bg-indigo-50 border-indigo-100",
            },
            {
              icon: CalendarCheck,
              title: "3. Direct Recruiter Pipeline",
              text: "Employers review pre-screened applicants, inspect CVs, shortlist candidates, and schedule video interviews directly.",
              color: "text-emerald-600 bg-emerald-50 border-emerald-100",
            },
          ].map((feature) => (
            <div key={feature.title} className="product-card rounded-2xl p-6 transition duration-200 hover:-translate-y-1">
              <div className={`flex size-10 items-center justify-center rounded-lg border ${feature.color}`}>
                <feature.icon size={20} />
              </div>
              <h3 className="font-display mt-3.5 text-sm font-bold text-slate-900">{feature.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Live Marketplace & Social Feed (3-Column Layout) ── */}
      <section id="features" className="grid gap-5 scroll-mt-24 lg:grid-cols-2">
        <article id="job-seekers" className="product-card overflow-hidden rounded-3xl scroll-mt-24">
          <div className="grid min-h-full sm:grid-cols-[.88fr_1.12fr]">
            <img src="/images/candidate-career-story.png" alt="Professional reviewing career opportunities on a laptop" className="h-64 w-full object-cover object-right sm:h-full" />
            <div className="flex flex-col justify-center p-7 sm:p-8">
              <p className="section-eyebrow text-xs font-bold uppercase">For talent</p>
              <h3 className="font-display mt-2 text-2xl font-bold text-[#0f2744]">Make each application count.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">Turn your CV into clear skills, see where you fit, and keep every application organized in one calm workspace.</p>
              <Link to="/workspace" className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900">Build your profile <ArrowRight size={16} /></Link>
            </div>
          </div>
        </article>
        <article id="recruiters" className="product-card overflow-hidden rounded-3xl scroll-mt-24">
          <div className="grid min-h-full sm:grid-cols-[1.12fr_.88fr]">
            <div className="flex flex-col justify-center p-7 sm:p-8">
              <p className="section-eyebrow text-xs font-bold uppercase">For employers</p>
              <h3 className="font-display mt-2 text-2xl font-bold text-[#0f2744]">A hiring pipeline your team can trust.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">Publish vacancies, review qualified applicants, and move candidates forward with clear, shared context.</p>
              <Link to="/workspace" className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900">Open employer workspace <ArrowRight size={16} /></Link>
            </div>
            <img src="/images/employer-hiring-story.png" alt="Hiring team reviewing applicants together" className="h-64 w-full object-cover object-left sm:h-full" />
          </div>
        </article>
      </section>

      <section className="grid gap-8 rounded-3xl border border-indigo-100 bg-indigo-50/60 p-7 sm:p-10 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
        <div>
          <p className="section-eyebrow text-xs font-bold uppercase">Career intelligence, without guesswork</p>
          <h2 className="font-display mt-2 text-3xl font-bold text-slate-900">See the why behind every match.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">SkillMatch turns your resume and each vacancy into a clear skills comparison—so you can focus on the opportunities worth your time.</p>
        </div>
        <div className="grid gap-3 text-sm text-slate-700">
          {[
            "Clear skill overlap and gaps",
            "Personalized recommendations from your real profile",
            "Secure, role-based career workspace",
          ].map((item) => <div key={item} className="flex items-center gap-3"><CheckCircle2 size={18} className="shrink-0 text-indigo-600" />{item}</div>)}
        </div>
      </section>

      <section className="grid gap-6 border-y border-slate-200 py-10 lg:grid-cols-2">
        <div>
          <p className="section-eyebrow text-xs font-bold uppercase">Questions, answered</p>
          <h2 className="font-display mt-2 text-3xl font-bold text-slate-900">Everything you need to get started.</h2>
        </div>
        <div className="space-y-4">
          {[
            ["How does AI matching work?", "We compare skills from your resume with the requirements in each role and show the overlap clearly."],
            ["Can I use SkillMatch as an employer?", "Yes. Employers can create company profiles, publish roles, and manage applications in a dedicated workspace."],
            ["Is my CV private?", "Your resume is protected by account ownership checks and is visible only to you, authorized employers reviewing your application, or administrators."],
          ].map(([question, answer]) => <div key={question} className="border-b border-slate-200 pb-4"><h3 className="font-display text-base font-bold text-slate-900">{question}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{answer}</p></div>)}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl bg-slate-950 px-7 py-10 text-center sm:px-12 sm:py-14">
        <p className="text-sm font-semibold text-violet-300">Your next opportunity can start here</p>
        <h2 className="font-display mx-auto mt-2 max-w-2xl text-3xl font-bold text-white sm:text-4xl">Build a career path with clearer signals.</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Create your profile, upload your CV, and explore roles matched to your skills.</p>
        <Link to="/login" className="mt-6 inline-flex"><Button size="lg">Get started free <ArrowRight size={17} /></Button></Link>
      </section>

      <section className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column (3 cols): Mini Profile & Trending Skills */}
        <aside className="lg:col-span-3 space-y-4">
          <ProfileMiniCard />

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Trending Skills</p>
              <Sparkles size={13} className="text-blue-600" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {skills.length ? (
                skills.map((s) => (
                  <Link
                    key={s}
                    to={`/jobs?q=${encodeURIComponent(s)}`}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition"
                  >
                    {s}
                  </Link>
                ))
              ) : (
                <p className="text-xs text-slate-400">Skills appear as jobs are posted.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 shadow-xs">
            <div className="flex items-center gap-2 text-blue-700">
              <BriefcaseBusiness size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Hiring Engineers?</p>
            </div>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Publish vacancies and review AI-ranked candidate scores in minutes.
            </p>
            <Link to="/workspace" className="mt-3 inline-block">
              <Button size="sm">Employer Desk</Button>
            </Link>
          </div>
        </aside>

        {/* Center Column (6 cols): Social Community Feed & Latest Roles */}
        <main className="lg:col-span-6 space-y-4">
          <SocialFeed />

          {/* Latest Open Roles */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Fresh Listings</p>
                <h3 className="font-display mt-0.5 text-base font-bold text-slate-900">Latest Open Positions</h3>
              </div>
              <Link to="/jobs">
                <Button variant="secondary" size="sm">
                  View All
                  <ChevronRight size={14} />
                </Button>
              </Link>
            </div>

            <div className="mt-2 divide-y divide-slate-100">
              {(jobs.data ?? []).slice(0, 4).map((job) => (
                <div key={job.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to="/jobs"
                      className="font-display text-sm font-bold text-slate-900 hover:text-blue-600 transition"
                    >
                      {job.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1.5">
                      <Building2 size={13} className="text-slate-400" />
                      <span>{job.company?.name ?? "Engineering Team"}</span>
                      <span>•</span>
                      <MapPin size={13} className="text-slate-400" />
                      <span>{job.location ?? "Remote"}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {job.jobType?.replace("_", " ") ?? "Full Time"}
                  </span>
                </div>
              ))}

              {!jobs.data?.length && (
                <p className="text-xs text-slate-400 py-6 text-center">No jobs posted yet.</p>
              )}
            </div>
          </div>
        </main>

        {/* Right Column (3 cols): Career Assistant & Top Companies */}
        <aside className="lg:col-span-3 space-y-4">
          <CareerBot />

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-slate-800 border-b border-slate-100 pb-2">
              <Building2 size={15} className="text-blue-600" />
              <p className="text-xs font-bold uppercase tracking-wider">Top Companies</p>
            </div>
            <div className="mt-2.5 divide-y divide-slate-100">
              {(companies.data ?? []).slice(0, 4).map((c) => (
                <div key={c.id} className="py-2 first:pt-0 last:pb-0">
                  <p className="text-xs font-bold text-slate-800">{c.name}</p>
                  <p className="text-[11px] text-slate-500">{c.location ?? c.website}</p>
                </div>
              ))}
              {!companies.data?.length && (
                <p className="text-xs text-slate-400 py-3 text-center">No companies registered yet.</p>
              )}
            </div>
          </div>
        </aside>
      </section>
    </PageShell>
  );
}
