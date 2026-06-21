"use client";

import Link from "next/link";
import { Search, ShoppingCart, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { productCategories } from "@/lib/constants/categories";
import { businessConfig } from "@/lib/constants/business";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header() {
  const router = useRouter();
  const { itemCount } = useCart();
  const [query, setQuery] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur">
      <div className="page-container">
        <div className="flex min-h-16 items-center gap-3">
          <MobileNavigation />
          <Link href="/" className="min-w-0 text-base font-bold leading-tight md:text-lg">
            {businessConfig.name}
          </Link>
          <nav className="hidden flex-1 items-center justify-center gap-1 md:flex" aria-label="Main navigation">
            {productCategories.map((category) => (
              <Link key={category.slug} href={`/shop/${category.slug}`} className="rounded-md px-3 py-2 text-sm hover:bg-[var(--muted)]">
                {category.shortLabel}
              </Link>
            ))}
            <Link href="/track" className="rounded-md px-3 py-2 text-sm hover:bg-[var(--muted)]">Repairs</Link>
            <Link href="/book" className="rounded-md px-3 py-2 text-sm hover:bg-[var(--muted)]">Eye Test</Link>
          </nav>
          <form onSubmit={handleSearch} className="hidden w-56 items-center gap-1 lg:flex" role="search">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" aria-label="Search products" />
            <Button type="submit" size="sm" variant="secondary" aria-label="Search">
              <Search className="h-4 w-4" aria-hidden />
            </Button>
          </form>
          <ThemeToggle />
          <Link href="/account" className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 hover:bg-[var(--muted)]" aria-label="Customer account">
            <User className="h-5 w-5" aria-hidden />
            <span className="hidden text-sm sm:inline">Account</span>
          </Link>
          <Link href="/cart" className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 hover:bg-[var(--muted)]" aria-label={`Cart, ${itemCount} items`}>
            <ShoppingCart className="h-5 w-5" aria-hidden />
            <span className="hidden text-sm sm:inline">Cart</span>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--primary)] px-1 text-xs text-[var(--primary-foreground)]" aria-hidden>
              {itemCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
