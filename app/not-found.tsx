import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page-container py-16">
      <div className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--primary)]">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">The page you requested is unavailable or has moved.</p>
        <Link href="/" className={buttonStyles({ className: "mt-5" })}>Go home</Link>
      </div>
    </div>
  );
}
