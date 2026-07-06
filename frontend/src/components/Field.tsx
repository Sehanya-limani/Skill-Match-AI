import { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../utils";

export function Field({ label, ...props }: InputProps) {
  return (
    <label className="grid gap-2 text-sm font-medium text-muted">
      {label}
      <input className={cn(`${fieldClass} h-12`)} {...props} />
    </label>
  );
}

export function TextArea({ label, ...props }: TextAreaProps) {
  return (
    <label className="grid gap-2 text-sm font-medium text-muted">
      {label}
      <textarea className={cn(`${fieldClass} min-h-32 resize-y py-3`)} {...props} />
    </label>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string };
type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

const fieldClass = "input-field rounded-2xl px-4 text-sm shadow-sm";
