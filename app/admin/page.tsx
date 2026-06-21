import { Card, CardContent } from "@/components/ui/card";
import { getAppointments } from "@/lib/repositories/appointments";
import { getOrders } from "@/lib/repositories/orders";
import { getProducts } from "@/lib/repositories/products";
import { getRepairTickets } from "@/lib/repositories/repairs";

export default async function AdminDashboardPage() {
  const [products, orders, repairs, appointments] = await Promise.all([
    getProducts({ pageSize: 100 }),
    getOrders(),
    getRepairTickets(),
    getAppointments()
  ]);

  const activeProducts = products.products.length;
  const lowStock = products.products.filter((product) => {
    const stock = product.variants.length > 0 ? product.variants.reduce((sum, variant) => sum + variant.stockCount, 0) : product.stockCount;
    return stock <= 2;
  }).length;
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const activeRepairs = repairs.filter((repair) => !["delivered", "cancelled"].includes(repair.status)).length;
  const today = new Date().toISOString().slice(0, 10);
  const todaysAppointments = appointments.filter((appointment) => appointment.appointmentDate === today).length;

  const cards = [
    ["Active products", activeProducts],
    ["Low-stock products", lowStock],
    ["Pending orders", pendingOrders],
    ["Active repair tickets", activeRepairs],
    ["Today's appointments", todaysAppointments]
  ] as const;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Operations dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardContent>
              <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
