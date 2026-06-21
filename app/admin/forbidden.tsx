import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function AdminForbiddenPage() {
  return (
    <div className="page-container py-16">
      <div className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--danger)]">Forbidden</p>
        <h1 className="mt-2 text-2xl font-semibold">Staff access required</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">Your account is signed in, but it is not authorized for operational pages.</p>
        <Link href="/" className={buttonStyles({ className: "mt-5" })}>Return to storefront</Link>
      </div>
    </div>
  );
}
