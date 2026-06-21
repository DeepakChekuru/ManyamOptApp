import Link from "next/link";
import { productCategories } from "@/lib/constants/categories";
import { businessConfig } from "@/lib/constants/business";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--card)]">
      <div className="page-container grid gap-8 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-semibold">{businessConfig.name}</p>
          <p className="mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
            Product shopping, optical prescription collection, eye-test booking and repair tracking in one place.
          </p>
          {businessConfig.address || businessConfig.phone || businessConfig.openingHours ? (
            <dl className="mt-4 space-y-1 text-sm text-[var(--muted-foreground)]">
              {businessConfig.address ? (
                <div><dt className="inline font-medium text-[var(--foreground)]">Address: </dt><dd className="inline">{businessConfig.address}</dd></div>
              ) : null}
              {businessConfig.phone ? (
                <div><dt className="inline font-medium text-[var(--foreground)]">Phone: </dt><dd className="inline">{businessConfig.phone}</dd></div>
              ) : null}
              {businessConfig.openingHours ? (
                <div><dt className="inline font-medium text-[var(--foreground)]">Hours: </dt><dd className="inline">{businessConfig.openingHours}</dd></div>
              ) : null}
            </dl>
          ) : null}
        </div>
        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted-foreground)]">
            {productCategories.map((category) => (
              <li key={category.slug}>
                <Link className="hover:text-[var(--foreground)]" href={`/shop/${category.slug}`}>{category.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold">Services</p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted-foreground)]">
            <li><Link className="hover:text-[var(--foreground)]" href="/track">Track repair</Link></li>
            <li><Link className="hover:text-[var(--foreground)]" href="/book">Book eye test</Link></li>
            <li><Link className="hover:text-[var(--foreground)]" href="/auth/login">Staff login</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
