import Link from "next/link";
import { Boxes, CalendarDays, Gauge, PackageSearch, ShoppingBag, Wrench } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/repairs", label: "Repairs", icon: Wrench },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/", label: "Storefront", icon: PackageSearch }
];

export function AdminSidebar() {
  return (
    <aside className="border-b border-[var(--border)] bg-[var(--card)] lg:min-h-screen lg:border-b-0 lg:border-r">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Admin</p>
          <SignOutButton />
        </div>
        <nav className="mt-4 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm hover:bg-[var(--muted)]">
                <Icon className="h-4 w-4" aria-hidden />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
