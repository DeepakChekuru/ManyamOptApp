import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types/product";
import { formatCurrency } from "@/lib/utils/currency";
import { getCategoryConfig } from "@/lib/constants/categories";
import { getProductStock, getStartingPrice } from "@/lib/repositories/products";

export function ProductCard({ product }: { product: Product }) {
  const stock = getProductStock(product);
  const category = getCategoryConfig(product.category);

  return (
    <article className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
      <Link href={`/shop/product/${product.slug}`} className="block">
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={500}
          height={390}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] w-full bg-[var(--muted)] object-cover"
          style={{ height: "auto" }}
        />
      </Link>
      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          <Badge>{category.shortLabel}</Badge>
          <Badge className={stock > 0 ? "text-[var(--primary)]" : "text-[var(--danger)]"}>{stock > 0 ? "In stock" : "Out of stock"}</Badge>
        </div>
        <Link href={`/shop/product/${product.slug}`} className="mt-3 block text-base font-semibold hover:underline">
          {product.name}
        </Link>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">{product.brand}</p>
        <p className="mt-3 text-lg font-bold">{formatCurrency(getStartingPrice(product))}</p>
      </div>
    </article>
  );
}
