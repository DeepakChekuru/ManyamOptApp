import type { Metadata } from "next";
import { ProductGrid } from "@/components/products/product-grid";
import { getProducts } from "@/lib/repositories/products";

export const metadata: Metadata = {
  title: "Search Products",
  description: "Search products by name, brand or category."
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = String(params.q ?? "");
  const result = await getProducts({ query, pageSize: 24 });

  return (
    <div className="page-container py-8">
      <h1 className="text-3xl font-semibold">Search results</h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">{query ? `Showing products matching "${query}".` : "Enter a product or brand name to search."}</p>
      <div className="mt-6">
        <ProductGrid products={result.products} />
      </div>
    </div>
  );
}
