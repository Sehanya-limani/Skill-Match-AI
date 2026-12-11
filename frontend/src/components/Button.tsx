import { ButtonHTMLAttributes } from "react";
import { cn } from "../utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
};

export function Button({ className, variant = "primary", size = "md", ...props }: Props) {
  const sizes = {
    sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-sm rounded-xl gap-2",
    lg: "h-11 px-5 text-base rounded-xl gap-2.5",
  };

  const styles = {
    primary:
      "bg-indigo-600 text-white font-semibold hover:bg-indigo-700 active:bg-indigo-800 shadow-sm shadow-indigo-600/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
    secondary:
      "border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 shadow-sm",
    outline:
      "border border-indigo-600 text-indigo-700 font-semibold hover:bg-indigo-50 active:bg-indigo-100",
    ghost:
      "text-slate-600 font-semibold hover:bg-slate-100 hover:text-slate-900",
    danger:
      "border border-red-200 bg-red-50 text-red-600 font-semibold hover:bg-red-100 hover:text-red-700",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition duration-150 disabled:cursor-not-allowed disabled:opacity-50 select-none",
        sizes[size],
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
