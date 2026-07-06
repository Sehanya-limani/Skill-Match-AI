import { useMemo } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, Building2, ChevronRight, ShieldCheck, WandSparkles } from "lucide-react";
import { api, Company, Job } from "../api";
import { CareerBot } from "../components/ai/CareerBot";
import { Button } from "../components/Button";
import { ProfileMiniCard, SocialFeed } from "../components/feed/SocialFeed";
import { HeroVisual3D } from "../components/HeroVisual3D";
import { PageShell, SectionBlock, UiCard } from "../components/Layout";
import { TiltCard } from "../components/TiltCard";

function collectSkills(jobs: Job[]) {
  return Array.from(new Set(jobs.flatMap((job) => (job.requiredSkills ?? "").split(",").map((s) => s.trim()).filter(Boolean))));
}

export function LandingPage() {
  const jobs = useQuery({ queryKey: ["public-jobs"], queryFn: async () => (await api.get<Job[]>("/jobs")).data });
  const companies = useQuery({ queryKey: ["public-companies"], queryFn: async () => (await api.get<Company[]>("/companies")).data });
  const skills = useMemo(() => collectSkills(jobs.data ?? []).slice(0, 8), [jobs.data]);

  return (
    <PageShell initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <SectionBlock>
        <TiltCard className="ui-card glass-panel-strong ui-card-pad-lg corner-frame overflow-hidden">
          <div className="hero-banner">
            <div className="hero-banner-copy">
              <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="chip-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold">
                <ShieldCheck size={16} />
                Professional talent network
              </motion.div>
              <h1 className="heading-hero mt-5">
                Your career network — <span className="glow-text">post, connect, and hire.</span>
              </h1>
              <p className="body-lg mt-4 max-w-2xl">
                Like a modern professional platform: share updates on the feed, browse jobs, build your profile, and manage hiring from your workspace.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/jobs"><Button size="lg">Browse jobs<ChevronRight size={16} /></Button></Link>
                <Link to="/login"><Button variant="outline" size="lg">Sign in<WandSparkles size={16} /></Button></Link>
              </div>
            </div>
            <div className="hero-banner-visual hidden md:block">
              <HeroVisual3D />
            </div>
          </div>
        </TiltCard>
      </SectionBlock>

      <SectionBlock>
        <div className="linkedin-layout">
          <aside className="linkedin-sidebar linkedin-left card-stack">
            <ProfileMiniCard />
            <UiCard padding="md">
              <p className="eyebrow">Trending skills</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.length ? skills.map((s) => <span key={s} className="chip-warm rounded-full px-3 py-1 text-xs font-semibold">{s}</span>) : <p className="body-sm">Skills appear as jobs are posted.</p>}
              </div>
            </UiCard>
          </aside>

          <main className="linkedin-main card-stack">
            <SocialFeed />
            <div id="jobs-preview">
            <UiCard padding="md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Opportunities</p>
                  <h2 className="heading-section mt-1">Latest jobs</h2>
                </div>
                <Link to="/jobs"><Button variant="outline" size="sm">View all</Button></Link>
              </div>
              <div className="mt-4 card-stack">
                {(jobs.data ?? []).slice(0, 3).map((job) => (
                  <div key={job.id} className="list-row">
                    <p className="heading-card !text-base">{job.title}</p>
                    <p className="body-sm mt-1">{job.company?.name ?? "Company"} · {job.location ?? "Remote"}</p>
                  </div>
                ))}
                {!jobs.data?.length ? <p className="body-sm">No jobs yet — employers can post from their workspace.</p> : null}
              </div>
            </UiCard>
            </div>
          </main>

          <aside className="linkedin-sidebar linkedin-right card-stack">
            <CareerBot />
            <UiCard padding="md">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-brand-teal" />
                <p className="heading-card !text-base">Companies</p>
              </div>
              <div className="mt-3 card-stack">
                {(companies.data ?? []).slice(0, 4).map((c) => (
                  <div key={c.id} className="list-row">
                    <p className="body-md font-semibold text-ink">{c.name}</p>
                    <p className="body-sm">{c.location ?? c.website}</p>
                  </div>
                ))}
              </div>
            </UiCard>
            <UiCard padding="md">
              <BriefcaseBusiness className="text-brand-teal" size={20} />
              <p className="heading-card mt-3">Ready to hire?</p>
              <p className="body-sm mt-2">Employers post jobs and review AI-ranked applicants in their workspace.</p>
              <Link to="/login" className="mt-4 inline-block"><Button size="sm" variant="secondary">Get started</Button></Link>
            </UiCard>
          </aside>
        </div>
      </SectionBlock>
    </PageShell>
  );
}
