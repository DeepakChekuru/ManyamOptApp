import { Badge } from "@/components/ui/badge";
import { repairStatuses, getRepairStatusLabel } from "@/lib/constants/repair-statuses";
import type { PublicRepairStatus } from "@/lib/types/repair";
import { formatDateTime } from "@/lib/utils/dates";

export function RepairTimeline({ repair }: { repair: PublicRepairStatus }) {
  const completed = new Set(repair.events.map((event) => event.status));

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">Tracking code</p>
          <h2 className="text-2xl font-semibold">{repair.trackingCode}</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">{repair.deviceName}</p>
        </div>
        <Badge>{getRepairStatusLabel(repair.status)}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[var(--muted-foreground)]">Last updated</dt>
          <dd>{formatDateTime(repair.updatedAt)}</dd>
        </div>
        {repair.expectedCompletionDate ? (
          <div>
            <dt className="text-[var(--muted-foreground)]">Estimated completion</dt>
            <dd>{formatDateTime(repair.expectedCompletionDate)}</dd>
          </div>
        ) : null}
      </dl>
      {repair.customerNotes ? <p className="mt-4 rounded-md bg-[var(--muted)] p-3 text-sm">{repair.customerNotes}</p> : null}
      <ol className="mt-6 space-y-4">
        {repairStatuses.map((status) => {
          const event = repair.events.find((item) => item.status === status.value);
          const isCurrent = repair.status === status.value;
          const isDone = completed.has(status.value);
          return (
            <li key={status.value} className="grid grid-cols-[24px_1fr] gap-3">
              <span
                className={
                  isCurrent || isDone
                    ? "mt-1 h-4 w-4 rounded-full bg-[var(--primary)]"
                    : "mt-1 h-4 w-4 rounded-full border border-[var(--border)]"
                }
                aria-hidden
              />
              <div>
                <p className={isCurrent ? "font-semibold text-[var(--primary)]" : "font-medium"}>{status.label}</p>
                <p className="text-sm text-[var(--muted-foreground)]">{event?.customerMessage ?? status.description}</p>
                {event ? <p className="mt-1 text-xs text-[var(--muted-foreground)]">{formatDateTime(event.createdAt)}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
