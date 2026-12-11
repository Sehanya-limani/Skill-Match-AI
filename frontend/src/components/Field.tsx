import { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../utils";

export function Field({ label, className, ...props }: InputProps) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
      {label}
      <input
        className={cn(
          "input-field h-10 w-full rounded-xl px-3.5 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none",
          className,
        )}
        {...props}
      />
    </label>
  );
}

export function TextArea({ label, className, ...props }: TextAreaProps) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-slate-700">
      {label}
      <textarea
        className={cn(
          "input-field min-h-28 w-full resize-y rounded-xl p-3 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none",
          className,
        )}
        {...props}
      />
    </label>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string };
type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };
