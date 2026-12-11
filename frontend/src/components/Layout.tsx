import { ReactNode } from "react";
import { cn } from "../utils";

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 flex flex-col gap-6", className)}>
      {children}
    </div>
  );
}

export function UiCard({
  children,
  className,
  padding = "md",
}: {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  strong?: boolean;
}) {
  const padClass = {
    none: "",
    sm: "p-3.5 sm:p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  }[padding];

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white shadow-xs transition-all duration-150",
        padClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  visual?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-6 shadow-xs", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          {eyebrow && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-100">
              {eyebrow}
            </span>
          )}
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {subtitle}
          </p>
        </div>
        {actions && <div className="shrink-0 flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function SplitLayout({
  main,
  side,
  className,
}: {
  main: ReactNode;
  side: ReactNode;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-12 items-start", className)}>
      <div className="lg:col-span-8 flex flex-col gap-6">{main}</div>
      <aside className="lg:col-span-4 flex flex-col gap-6">{side}</aside>
    </div>
  );
}

export function ContentSection({
  title,
  subtitle,
  eyebrow,
  children,
  action,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
  id?: string;
  action?: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      {title ? (
        <div className="flex items-end justify-between border-b border-slate-200 pb-2.5">
          <div>
            {eyebrow && <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{eyebrow}</p>}
            <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      ) : null}
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function SectionBlock({ children, className }: { children: ReactNode; className?: string; id?: string }) {
  return <div className={cn("w-full", className)}>{children}</div>;
}

export function StatsGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}>{children}</div>;
}

export function CardGrid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const colClass = {
    2: "grid grid-cols-1 md:grid-cols-2 gap-4",
    3: "grid grid-cols-1 md:grid-cols-3 gap-4",
    4: "grid grid-cols-2 lg:grid-cols-4 gap-4",
  }[cols];
  return <div className={colClass}>{children}</div>;
}

export function NavBar({ logo, nav, actions }: { logo: ReactNode; nav: ReactNode; actions: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3">
      <div className="flex items-center gap-6">{logo}</div>
      <div className="hidden md:flex items-center gap-1">{nav}</div>
      <div className="flex items-center gap-3">{actions}</div>
    </div>
  );
}
