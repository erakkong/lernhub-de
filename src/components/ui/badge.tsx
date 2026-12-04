import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "accent";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
        variant === "default" &&
          "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]",
        variant === "outline" &&
          "border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]",
        variant === "accent" &&
          "border-violet-500/30 bg-violet-500/15 text-violet-400",
        className
      )}
      {...props}
    />
  );
}
