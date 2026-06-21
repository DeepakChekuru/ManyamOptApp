import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full border border-[var(--border)] bg-[var(--muted)] px-3 text-xs font-medium text-[var(--foreground)]",
        className
      )}
      {...props}
    />
  );
}
