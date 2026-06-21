import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductGrid } from "@/components/products/product-grid";
import { ProductPurchasePanel } from "@/components/products/product-purchase-panel";
import { Badge } from "@/components/ui/badge";
import { getCategoryConfig } from "@/lib/constants/categories";
import { getProductById, getRelatedProducts } from "@/lib/repositories/products";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return {};

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.imageUrl]
    }
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const category = getCategoryConfig(product.category);
  const related = await getRelatedProducts(product);

  return (
    <div className="page-container py-8 pb-24 md:pb-8">
      <Link href={`/shop/${product.category}`} className="text-sm text-[var(--primary)] hover:underline">
        Back to {category.label}
      </Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_420px]">
        <ProductGallery product={product} />
        <section className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge>{category.shortLabel}</Badge>
              <Badge>{product.brand}</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-semibold">{product.name}</h1>
            <p className="mt-3 text-[var(--muted-foreground)]">{product.description}</p>
          </div>
          <ProductPurchasePanel product={product} />
        </section>
      </div>
      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold">Related products</h2>
        <ProductGrid products={related} />
      </section>
    </div>
  );
}
