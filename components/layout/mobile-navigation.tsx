"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { productCategories } from "@/lib/constants/categories";
import { Button } from "@/components/ui/button";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu className="h-5 w-5" aria-hidden />
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-black/50" role="presentation">
          <nav className="ml-auto flex h-full w-[min(86vw,360px)] flex-col gap-2 bg-[var(--card)] p-4 shadow-xl" aria-label="Mobile navigation">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Menu</p>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)} aria-label="Close navigation">
                <X className="h-5 w-5" aria-hidden />
              </Button>
            </div>
            <Link className="rounded-md px-3 py-3 hover:bg-[var(--muted)]" href="/" onClick={() => setOpen(false)}>Home</Link>
            {productCategories.map((category) => (
              <Link
                key={category.slug}
                className="rounded-md px-3 py-3 hover:bg-[var(--muted)]"
                href={`/shop/${category.slug}`}
                onClick={() => setOpen(false)}
              >
                {category.shortLabel}
              </Link>
            ))}
            <Link className="rounded-md px-3 py-3 hover:bg-[var(--muted)]" href="/account" onClick={() => setOpen(false)}>Account</Link>
            <Link className="rounded-md px-3 py-3 hover:bg-[var(--muted)]" href="/track" onClick={() => setOpen(false)}>Track Repair</Link>
            <Link className="rounded-md px-3 py-3 hover:bg-[var(--muted)]" href="/book" onClick={() => setOpen(false)}>Book Eye Test</Link>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
