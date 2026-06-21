import { StatusUpdateForm } from "@/components/admin/status-update-form";
import { RepairCreateForm } from "@/components/admin/repair-create-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getRepairTickets } from "@/lib/repositories/repairs";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/dates";

export default async function AdminRepairsPage() {
  const repairs = await getRepairTickets();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Repair management</h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">Status updates append customer-visible timeline events in the same operation.</p>
      <RepairCreateForm />
      <div className="mt-6 grid gap-4">
        {repairs.map((repair) => (
          <Card key={repair.id}>
            <CardContent>
              <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{repair.trackingCode}</h2>
                    <Badge>{repair.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">{repair.deviceName} - {repair.issueDescription}</p>
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    <div><dt className="text-[var(--muted-foreground)]">Updated</dt><dd>{formatDateTime(repair.updatedAt)}</dd></div>
                    <div><dt className="text-[var(--muted-foreground)]">Estimated cost</dt><dd>{repair.estimatedCost ? formatCurrency(repair.estimatedCost) : "Not set"}</dd></div>
                  </dl>
                </div>
                <StatusUpdateForm ticketId={repair.id} currentStatus={repair.status} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
