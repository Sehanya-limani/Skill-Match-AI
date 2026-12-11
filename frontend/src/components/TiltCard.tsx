import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  depth?: number;
};

export function TiltCard({ children, className, depth, ...props }: Props) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-150 hover:border-slate-300",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
