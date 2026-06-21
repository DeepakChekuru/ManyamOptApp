import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { productCategories } from "@/lib/constants/categories";

const highlights = [
  { title: "Tech and Gadgets", copy: "Phones and mobile accessories with practical variants.", href: "/shop/gadgets" },
  { title: "Watches and Clocks", copy: "Daily watches, formal styles and wall clocks.", href: "/shop/watches" },
  { title: "Opticals and Sunglasses", copy: "Frames, lenses and sun protection with prescription collection.", href: "/shop/opticals" }
];

export function CategorySplitBanner() {
  return (
    <section className="grid gap-3 md:grid-cols-3" aria-label="Featured categories">
      {highlights.map((item) => (
        <Link key={item.title} href={item.href} className="group rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 hover:border-[var(--primary)]">
          <h2 className="text-lg font-semibold">{item.title}</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">{item.copy}</p>
          <span className="mt-4 inline-flex items-center text-sm font-medium text-[var(--primary)]">
            Explore <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
      ))}
      <div className="sr-only">
        {productCategories.map((category) => category.label).join(", ")}
      </div>
    </section>
  );
}
