import { ProductGrid } from "@/components/products/product-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { getFeaturedProducts } from "@/lib/repositories/products";
import type { Product } from "@/lib/types/product";

export async function FeaturedProducts() {
  let products: Product[] = [];
  let failed = false;

  try {
    products = await getFeaturedProducts(6);
  } catch (error) {
    failed = true;
    console.error("featured_products_unavailable", error);
  }

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--primary)]">Featured</p>
          <h2 className="text-2xl font-semibold">Popular products</h2>
        </div>
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : failed ? (
        <EmptyState title="Featured products are temporarily unavailable." />
      ) : (
        <EmptyState title="No featured products are currently available." />
      )}
    </section>
  );
}
