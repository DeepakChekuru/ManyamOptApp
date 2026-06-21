import Link from "next/link";
import { CalendarCheck, Wrench } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export function ServiceCta() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
        <Wrench className="h-8 w-8 text-[var(--primary)]" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold">Track your repair</h2>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">Use your tracking code plus phone verification to see customer-visible progress.</p>
        <Link href="/track" className={buttonStyles({ className: "mt-4" })}>Track repair</Link>
      </div>
      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
        <CalendarCheck className="h-8 w-8 text-[var(--primary)]" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold">Book an eye test</h2>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">Choose an available slot and receive confirmation after the booking is stored.</p>
        <Link href="/book" className={buttonStyles({ className: "mt-4" })}>Book appointment</Link>
      </div>
    </section>
  );
}
