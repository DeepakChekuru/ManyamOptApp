import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileFilterDrawer } from "@/components/products/mobile-filter-drawer";
import { ProductFilters } from "@/components/products/product-filters";
import { ProductGrid } from "@/components/products/product-grid";
import { getCategoryConfig, isProductCategory } from "@/lib/constants/categories";
import { getProductsByCategory } from "@/lib/repositories/products";
import type { ProductFilters as ProductFilterType } from "@/lib/types/product";
import { productFilterSchema } from "@/lib/validations/product";
import { pluralize } from "@/lib/utils/pluralize";

type PageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  if (!isProductCategory(category)) return {};
  const config = getCategoryConfig(category);
  return {
    title: config.label,
    description: config.description
  };
}

function parseFilters(searchParams: Record<string, string | string[] | undefined>): Omit<ProductFilterType, "category"> {
  const parsed = productFilterSchema.safeParse(searchParams);
  const values = parsed.success ? parsed.data : { sort: "relevance" as const, page: 1 };
  const brandValue = "brand" in values ? values.brand : undefined;
  const brands = Array.isArray(brandValue) ? brandValue : brandValue ? [brandValue] : undefined;

  return {
    query: "q" in values ? values.q : undefined,
    minPrice: "minPrice" in values ? values.minPrice : undefined,
    maxPrice: "maxPrice" in values ? values.maxPrice : undefined,
    inStock: "inStock" in values ? values.inStock === "true" : false,
    brands,
    sort: values.sort,
    page: values.page,
    pageSize: 12
  };
}

function hasActiveFilters(searchParams: Record<string, string | string[] | undefined>): boolean {
  return ["q", "minPrice", "maxPrice", "inStock", "brand"].some((key) => {
    const value = searchParams[key];
    if (Array.isArray(value)) return value.some(Boolean);
    return Boolean(value);
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { category } = await params;
  if (!isProductCategory(category)) notFound();

  const rawSearchParams = await searchParams;
  const filters = parseFilters(rawSearchParams);
  const result = await getProductsByCategory(category, filters);
  const config = getCategoryConfig(category);
  const pageCount = Math.max(1, Math.ceil(result.total / result.pageSize));
  const filtered = hasActiveFilters(rawSearchParams);

  return (
    <div className="page-container py-8">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-wide text-[var(--primary)]">Shop</p>
        <h1 className="text-3xl font-semibold">{config.label}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">{config.description}</p>
      </div>
      <div className="mb-4">
        <MobileFilterDrawer brands={result.brands} searchParams={rawSearchParams} />
      </div>
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <aside className="hidden md:block">
          <ProductFilters brands={result.brands} searchParams={rawSearchParams} />
        </aside>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--muted-foreground)]">
            <p>{pluralize(result.total, "product")} found</p>
            <p>Page {result.page} of {pageCount}</p>
          </div>
          <ProductGrid
            products={result.products}
            emptyTitle={filtered ? "No products match your search or filters." : "No products have been added to this category yet."}
          />
        </section>
      </div>
    </div>
  );
}
