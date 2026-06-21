"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function Dialog({
  open,
  title,
  children,
  onClose
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="w-full max-w-lg rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="dialog-title" className="text-lg font-semibold">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close dialog">Close</Button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
