import { ButtonHTMLAttributes } from "react";
import { cn } from "../utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
};

export function Button({ className, variant = "primary", size = "md", ...props }: Props) {
  const sizes = {
    sm: "h-9 px-4 text-xs",
    md: "h-11 px-5 text-sm",
    lg: "h-12 px-7 text-base",
  };

  const styles = {
    primary:
      "gradient-primary text-white shadow-brand hover:shadow-[0_12px_32px_rgba(40,81,114,0.35)] hover:-translate-y-0.5",
    secondary:
      "border border-brand-steel bg-white text-ink shadow-card hover:border-brand-teal/40 hover:bg-brand-snow hover:-translate-y-0.5",
    ghost: "text-muted hover:bg-white/80 hover:text-ink",
    outline:
      "corner-frame border border-brand-teal/30 bg-transparent text-ink hover:bg-brand-teal/5 hover:border-brand-teal/50",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        sizes[size],
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
