"use client";

import { Button } from "@/components/ui/button";

export default function CategoryError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page-container py-12">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <h1 className="text-xl font-semibold">Unable to load products</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">{error.message || "Please retry the catalogue request."}</p>
        <Button className="mt-4" onClick={reset}>Retry</Button>
      </div>
    </div>
  );
}
