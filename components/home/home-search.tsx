"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Suggestion = {
  id: string;
  name: string;
  brand: string;
  category: string;
};

export function HomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
      if (response.ok) {
        const body = (await response.json()) as { suggestions: Suggestion[] };
        setSuggestions(body.suggestions);
      }
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  }

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="flex gap-2" role="search">
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (event.target.value.trim().length < 2) setSuggestions([]);
          }}
          placeholder="Search phones, watches, frames or brands"
          aria-label="Search products"
        />
        <Button type="submit">
          <Search className="mr-2 h-4 w-4" aria-hidden />
          Search
        </Button>
      </form>
      {suggestions.length > 0 ? (
        <div className="absolute z-20 mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg">
          {suggestions.map((item) => (
            <Link key={item.id} href={`/shop/product/${item.id}`} className="block rounded-md px-3 py-2 text-sm hover:bg-[var(--muted)]">
              <span className="font-medium">{item.name}</span>
              <span className="block text-xs text-[var(--muted-foreground)]">{item.brand} - {item.category}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
