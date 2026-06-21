import Image from "next/image";
import Link from "next/link";
import {
  InventoryQuickForm,
  ProductCreateForm,
  ProductEditForm,
  ProductFlagForm,
  ProductImageUploadForm,
  ProductVariantCreateForm,
  ProductVariantEditForm
} from "@/components/admin/product-admin-forms";
import { Badge } from "@/components/ui/badge";
import { getAdminProducts } from "@/lib/repositories/products";
import { formatCurrency } from "@/lib/utils/currency";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const editId = typeof params.edit === "string" ? params.edit : undefined;
  const products = await getAdminProducts();
  const editProduct = products.find((product) => product.id === editId);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Product management</h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">Create products, update inventory, manage variants and mark featured items.</p>
      <div className="mt-6">
        <ProductCreateForm />
      </div>
      {editProduct ? (
        <section className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Edit {editProduct.name}</h2>
            <Link href="/admin/products" className="text-sm text-[var(--primary)] hover:underline">Close</Link>
          </div>
          <ProductEditForm product={editProduct} />
        </section>
      ) : null}
      <div className="mt-6 grid gap-3">
        {products.length === 0 ? (
          <p className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted-foreground)]">
            No products have been added yet.
          </p>
        ) : products.map((product) => (
          <article key={product.id} className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="grid gap-4 md:grid-cols-[80px_1fr_auto] md:items-center">
              <Image src={product.imageUrl} alt={product.name} width={80} height={80} className="rounded-md bg-[var(--muted)]" style={{ width: 80, height: 80 }} />
              <div>
                <h2 className="font-semibold">{product.name}</h2>
                <p className="text-sm text-[var(--muted-foreground)]">{product.slug} - {product.brand} - {formatCurrency(product.basePrice)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge>{product.category}</Badge>
                  {product.featured ? <Badge>Featured</Badge> : null}
                  <Badge>{product.isActive ? "Active" : "Inactive"}</Badge>
                </div>
              </div>
              <div className="grid gap-3">
                <InventoryQuickForm product={product} />
                <div className="flex flex-wrap gap-2">
                  <ProductFlagForm product={product} type="active" />
                  <ProductFlagForm product={product} type="featured" />
                  <Link href={`/admin/products?edit=${product.id}`} className="inline-flex min-h-9 items-center rounded-md border border-[var(--border)] px-3 text-sm hover:bg-[var(--muted)]">
                    Edit
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <section>
                <h3 className="mb-2 text-sm font-semibold">Variants</h3>
                <div className="grid gap-2">
                  <ProductVariantCreateForm product={product} />
                  {product.variants.map((variant) => (
                    <ProductVariantEditForm key={variant.id} product={product} variant={variant} />
                  ))}
                </div>
              </section>
              <section>
                <h3 className="mb-2 text-sm font-semibold">Images</h3>
                <ProductImageUploadForm product={product} />
                {product.images.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-[var(--muted-foreground)]">
                    {product.images.map((image) => (
                      <li key={image.id}>{image.sortOrder}. {image.altText}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-[var(--muted-foreground)]">No gallery images uploaded yet.</p>
                )}
              </section>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
