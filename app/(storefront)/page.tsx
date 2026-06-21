import Link from "next/link";
import { CategorySplitBanner } from "@/components/home/category-split-banner";
import { FeaturedProducts } from "@/components/home/featured-products";
import { HomeSearch } from "@/components/home/home-search";
import { ServiceCta } from "@/components/home/service-cta";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { productCategories } from "@/lib/constants/categories";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="page-container py-3">
          <p className="text-sm text-[var(--muted-foreground)]">Shop products, book eye tests and track repairs from one unified store platform.</p>
        </div>
      </section>
      <section className="page-container py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <Badge>Retail, optical clinic and repairs</Badge>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">Manyam Opticals & Watch Centre</h1>
            <p className="mt-4 max-w-2xl text-lg text-[var(--muted-foreground)]">
              Browse gadgets, watches, clocks, sunglasses and optical products, then use the same platform for appointment booking and repair tracking.
            </p>
            <div className="mt-6 max-w-2xl">
              <HomeSearch />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/track" className={buttonStyles()}>Track Your Repair</Link>
              <Link href="/book" className={buttonStyles({ variant: "secondary" })}>Book Eye Test</Link>
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-xl font-semibold">Service process</h2>
            <ol className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
              <li><strong className="text-[var(--foreground)]">Browse or request:</strong> Pick products, enquiry checkout or service route.</li>
              <li><strong className="text-[var(--foreground)]">Store confirmation:</strong> Availability, appointments and repairs are confirmed after server-side validation.</li>
              <li><strong className="text-[var(--foreground)]">Fulfilment:</strong> Pay in store, cash on delivery or continue as an order enquiry.</li>
            </ol>
          </div>
        </div>
      </section>
      <div className="page-container space-y-12">
        <CategorySplitBanner />
        <ServiceCta />
        <FeaturedProducts />
        <section>
          <h2 className="text-2xl font-semibold">Shop by category</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {productCategories.map((category) => (
              <Link key={category.slug} href={`/shop/${category.slug}`} className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)]">
                <span className="font-medium">{category.shortLabel}</span>
                <span className="mt-2 block text-sm text-[var(--muted-foreground)]">{category.description}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="text-2xl font-semibold">Repair updates that respect privacy</h2>
          <p className="mt-2 max-w-3xl text-sm text-[var(--muted-foreground)]">
            Public tracking requires a tracking code plus phone verification and shows only customer-safe status events.
          </p>
        </section>
      </div>
    </div>
  );
}
