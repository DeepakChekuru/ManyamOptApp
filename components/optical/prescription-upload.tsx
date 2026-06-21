"use client";

import type { ChangeEvent } from "react";
import { Input } from "@/components/ui/input";

export function PrescriptionUpload({ onStoragePath }: { onStoragePath: (path: string) => void }) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    onStoragePath(`prescriptions/pending/${crypto.randomUUID()}-${file.name}`);
  }

  return (
    <label className="block text-sm">
      Upload prescription image
      <Input className="mt-1" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleChange} />
      <span className="mt-1 block text-xs text-[var(--muted-foreground)]">
        The app stores only a private storage path. Live uploads should use the private Supabase prescriptions bucket.
      </span>
    </label>
  );
}
