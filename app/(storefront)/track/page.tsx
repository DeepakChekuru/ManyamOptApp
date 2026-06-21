import type { Metadata } from "next";
import { RepairSearchForm } from "@/components/repairs/repair-search-form";

export const metadata: Metadata = {
  title: "Track Repair",
  description: "Track mobile, watch and clock repairs with secure verification."
};

export default function TrackPage() {
  return (
    <div className="page-container py-8">
      <h1 className="text-3xl font-semibold">Track your repair</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
        Public tracking requires your tracking code plus the full phone number or last four digits. Results never expose internal notes or other tickets.
      </p>
      <div className="mt-6">
        <RepairSearchForm />
      </div>
    </div>
  );
}
