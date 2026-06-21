import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireStaff } from "@/lib/auth/staff";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();

  return (
    <div className="grid lg:grid-cols-[260px_1fr]">
      <AdminSidebar />
      <div className="min-w-0 p-4 lg:p-6">{children}</div>
    </div>
  );
}
