import { AppointmentStatusForm, SlotAvailabilityForm, SlotCreateForm } from "@/components/admin/appointment-admin-forms";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAppointments, getAvailableAppointmentSlots } from "@/lib/repositories/appointments";

export default async function AdminAppointmentsPage() {
  const [appointments, slots] = await Promise.all([getAppointments(), getAvailableAppointmentSlots()]);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Appointment management</h1>
      <div className="mt-6">
        <SlotCreateForm />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-semibold">Bookings</h2>
          <div className="grid gap-3">
            {appointments.length === 0 ? (
              <Card><CardContent><p className="text-sm text-[var(--muted-foreground)]">No bookings yet.</p></CardContent></Card>
            ) : appointments.map((appointment) => (
              <Card key={appointment.id}>
                <CardContent>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{appointment.customerName}</h3>
                      <p className="text-sm text-[var(--muted-foreground)]">{appointment.appointmentDate} - {appointment.timeSlot}</p>
                    </div>
                    <Badge>{appointment.status}</Badge>
                  </div>
                  <AppointmentStatusForm appointment={appointment} />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">Open slots</h2>
          <div className="grid gap-3">
            {slots.map((slot) => (
              <Card key={slot.id}>
                <CardContent>
                  <h3 className="font-semibold">{slot.appointmentDate}</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">{slot.startTime} - {slot.endTime} - {slot.capacity - slot.bookedCount} open</p>
                  <SlotAvailabilityForm slot={slot} />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
