import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "../utils";

type PageShellProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
};

export function PageShell({ children, className, ...props }: PageShellProps) {
  return (
    <motion.div className={cn("page-shell page-wrap", className)} {...props}>
      {children}
    </motion.div>
  );
}

type SplitLayoutProps = {
  main: ReactNode;
  side: ReactNode;
  reverse?: boolean;
  className?: string;
};

export function SplitLayout({ main, side, reverse = false, className }: SplitLayoutProps) {
  return (
    <div className={cn("split-layout", reverse && "split-layout-reverse", className)}>
      <div className="split-main card-stack">{main}</div>
      <aside className="split-side card-stack">{side}</aside>
    </div>
  );
}

type UiCardProps = {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  padding?: "sm" | "md" | "lg";
};

export function UiCard({ children, className, strong = false, padding = "md" }: UiCardProps) {
  const pad = { sm: "ui-card-pad-sm", md: "ui-card-pad-md", lg: "ui-card-pad-lg" }[padding];
  return (
    <div className={cn("ui-card", strong ? "glass-panel-strong" : "glass-panel", pad, className)}>
      {children}
    </div>
  );
}

type PageHeroProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  visual?: ReactNode;
  className?: string;
};

export function PageHero({ eyebrow, title, subtitle, visual, className }: PageHeroProps) {
  return (
    <UiCard strong padding="lg" className={cn("animate-enter corner-frame overflow-hidden", className)}>
      <div className="hero-banner">
        <div className="hero-banner-copy">
          <p className="chip-accent inline-flex items-center gap-2 rounded-full px-3 py-1">
            <span className="eyebrow !text-[0.65rem]">{eyebrow}</span>
          </p>
          <h1 className="heading-page mt-4">{title}</h1>
          <p className="body-lg mt-3 max-w-xl">{subtitle}</p>
        </div>
        {visual ? <div className="hero-banner-visual">{visual}</div> : null}
      </div>
    </UiCard>
  );
}

export function ContentSection({
  title,
  subtitle,
  eyebrow,
  children,
  id,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="content-section">
      {title ? (
        <div className="section-header">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 className="heading-section mt-2">{title}</h2>
          {subtitle ? <p className="body-md mt-2 max-w-2xl">{subtitle}</p> : null}
        </div>
      ) : null}
      <div className="card-stack">{children}</div>
    </section>
  );
}

export function NavBar({ logo, nav, actions }: { logo: ReactNode; nav: ReactNode; actions: ReactNode }) {
  return (
    <div className="nav-bar-grid py-3 md:py-4">
      <div className="flex min-w-0 items-center justify-start">{logo}</div>
      <nav className="hidden justify-self-center lg:block">{nav}</nav>
      <div className="flex items-center justify-end gap-2">{actions}</div>
    </div>
  );
}

export function SectionBlock({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("section-block", className)}>
      {children}
    </section>
  );
}

export function CardGrid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  return <div className={cn("card-grid card-grid-equal", cols === 3 && "card-grid-3", cols === 4 && "card-grid-4")}>{children}</div>;
}

export function StatsGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("stats-grid stats-grid-equal", className)}>{children}</div>;
}
