import { ProductRepositoryError, ProductRepositoryTimeoutError, withTimeout } from "@/lib/errors";
import { ConfigurationError, getPublicEnv } from "@/lib/env/public";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicServerClient } from "@/lib/supabase/public-server";
import type { Product, ProductCategory, ProductFilters, ProductImage, ProductListResult, ProductVariant } from "@/lib/types/product";
import { productMutationSchema, productVariantMutationSchema } from "@/lib/validations/product";
import { compareMoney, getVariantPrice } from "@/lib/utils/currency";

const PRODUCT_QUERY_TIMEOUT_MS = 8000;

export type ProductSort = NonNullable<ProductFilters["sort"]>;

export type ProductSearchInput = {
  query?: string;
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  brands?: string[];
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
};

export type ProductSearchResult = ProductListResult & {
  totalPages: number;
};

export interface ProductRepository {
  getFeaturedProducts(limit?: number): Promise<Product[]>;
  searchProducts(input: ProductSearchInput): Promise<ProductSearchResult>;
  getProductByIdOrSlug(idOrSlug: string): Promise<Product | null>;
}

type ProductRow = {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  description: string;
  category: ProductCategory;
  brand: string;
  base_price: string;
  image_url: string | null;
  stock_count: number;
  is_active: boolean;
  featured: boolean;
  metadata: Product["metadata"];
  created_at: string;
  updated_at: string;
};

type ProductImageRow = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string;
  sort_order: number;
  created_at: string;
};

type ProductVariantRow = {
  id: string;
  product_id: string;
  variant_name: string;
  sku: string | null;
  attributes: Record<string, string>;
  price_modifier: string;
  stock_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

function publicStorageUrl(storagePath: string, fallback: string): string {
  if (/^https?:\/\//i.test(storagePath) || storagePath.startsWith("/")) return storagePath;

  try {
    const encodedPath = storagePath.split("/").map(encodeURIComponent).join("/");
    return `${getPublicEnv().NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${encodedPath}`;
  } catch {
    return fallback;
  }
}

function logRepositoryFailure(operation: string, startedAt: number, error: unknown, context: Record<string, string | number | undefined> = {}) {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : undefined;
  const name = error instanceof Error ? error.name : undefined;
  const message = error instanceof Error ? error.message : undefined;
  console.error("product_repository_failed", {
    operation,
    durationMs: Date.now() - startedAt,
    code,
    name,
    message,
    ...context
  });
}

function toRepositoryError(error: unknown): ProductRepositoryError {
  if (error instanceof ProductRepositoryError) return error;
  if (error instanceof ConfigurationError) {
    return new ProductRepositoryError(`Supabase is not configured: ${error.message}`);
  }
  return new ProductRepositoryError();
}

function mapRow(row: ProductRow, images: ProductImageRow[] = [], variants: ProductVariantRow[] = []): Product {
  const productImages: ProductImage[] = images.map((item) => ({
    id: item.id,
    productId: item.product_id,
    storagePath: item.storage_path,
    altText: item.alt_text,
    sortOrder: item.sort_order,
    publicUrl: publicStorageUrl(item.storage_path, row.image_url ?? "/placeholders/opticals.svg")
  }));

  const productVariants: ProductVariant[] = variants.map((item) => ({
    id: item.id,
    productId: item.product_id,
    variantName: item.variant_name,
    sku: item.sku ?? "",
    attributes: item.attributes ?? {},
    priceModifier: item.price_modifier,
    stockCount: item.stock_count,
    isActive: item.is_active,
    createdAt: item.created_at,
    updatedAt: item.updated_at
  }));

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    description: row.description,
    category: row.category,
    brand: row.brand,
    basePrice: row.base_price,
    imageUrl: row.image_url ?? "/placeholders/opticals.svg",
    stockCount: row.stock_count,
    isActive: row.is_active,
    featured: row.featured,
    metadata: row.metadata ?? {},
    images: productImages,
    variants: productVariants,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function getProductStock(product: Product): number {
  const activeVariants = product.variants.filter((variant) => variant.isActive);
  if (activeVariants.length > 0) {
    return activeVariants.reduce((sum, variant) => sum + variant.stockCount, 0);
  }
  return product.stockCount;
}

export function getStartingPrice(product: Product): string {
  const activeVariants = product.variants.filter((variant) => variant.isActive);
  if (activeVariants.length === 0) {
    return product.basePrice;
  }
  return activeVariants.map((variant) => getVariantPrice(product.basePrice, variant.priceModifier)).sort(compareMoney)[0];
}

function normalizeFilters(filters: ProductFilters = {}): ProductSearchInput {
  return {
    query: filters.query?.trim() || undefined,
    category: filters.category,
    minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    inStockOnly: filters.inStock,
    brands: filters.brands,
    sort: filters.sort ?? "relevance",
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 12
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function searchMatch(product: Product, query: string): boolean {
  const normalized = query.toLowerCase();
  return [product.name, product.brand, product.sku ?? "", product.description, product.category].some((value) => value.toLowerCase().includes(normalized));
}

function applyLocalComputedFilters(products: Product[], filters: ProductSearchInput): ProductSearchResult {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 12;
  let filtered = products;

  if (filters.query) {
    filtered = filtered.filter((product) => searchMatch(product, filters.query ?? ""));
  }

  if (filters.inStockOnly) {
    filtered = filtered.filter((product) => getProductStock(product) > 0);
  }

  if (filters.brands?.length) {
    const brands = new Set(filters.brands.map((brand) => brand.toLowerCase()));
    filtered = filtered.filter((product) => brands.has(product.brand.toLowerCase()));
  }

  if (typeof filters.minPrice === "number" && Number.isFinite(filters.minPrice)) {
    filtered = filtered.filter((product) => compareMoney(getStartingPrice(product), String(filters.minPrice)) >= 0);
  }

  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    filtered = filtered.filter((product) => compareMoney(getStartingPrice(product), String(filters.maxPrice)) <= 0);
  }

  const brands = Array.from(new Set(filtered.map((product) => product.brand))).sort();

  filtered = [...filtered].sort((a, b) => {
    if (filters.sort === "price_asc") return compareMoney(getStartingPrice(a), getStartingPrice(b));
    if (filters.sort === "price_desc") return compareMoney(getStartingPrice(b), getStartingPrice(a));
    if (filters.sort === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return Number(b.featured) - Number(a.featured) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return {
    products: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    brands
  };
}

async function hydrateProductRows(rows: ProductRow[], includeInactiveVariants = false): Promise<Product[]> {
  if (rows.length === 0) return [];

  const supabase = includeInactiveVariants ? createSupabaseAdminClient() : createSupabasePublicServerClient();
  const productIds = rows.map((row) => row.id);
  const variantsQuery = supabase.from("product_variants").select("*").in("product_id", productIds);
  const [imagesResult, variantsResult] = await Promise.all([
    supabase.from("product_images").select("*").in("product_id", productIds).order("sort_order"),
    includeInactiveVariants ? variantsQuery : variantsQuery.eq("is_active", true)
  ]);

  if (imagesResult.error) {
    throw imagesResult.error;
  }
  if (variantsResult.error) {
    throw variantsResult.error;
  }

  const imagesByProduct = new Map<string, ProductImageRow[]>();
  for (const image of (imagesResult.data ?? []) as ProductImageRow[]) {
    imagesByProduct.set(image.product_id, [...(imagesByProduct.get(image.product_id) ?? []), image]);
  }

  const variantsByProduct = new Map<string, ProductVariantRow[]>();
  for (const variant of (variantsResult.data ?? []) as ProductVariantRow[]) {
    variantsByProduct.set(variant.product_id, [...(variantsByProduct.get(variant.product_id) ?? []), variant]);
  }

  return rows.map((row) => mapRow(row, imagesByProduct.get(row.id) ?? [], variantsByProduct.get(row.id) ?? []));
}

async function loadActiveProducts(filters: ProductSearchInput): Promise<Product[]> {
  const supabase = createSupabasePublicServerClient();
  let query = supabase.from("products").select("*").eq("is_active", true);

  if (filters.category) query = query.eq("category", filters.category);

  const { data, error } = await query.order("featured", { ascending: false }).order("created_at", { ascending: false }).limit(300);
  if (error) throw error;

  return hydrateProductRows((data ?? []) as ProductRow[]);
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

async function assertPrivilegedMutation() {
  const { requireStaff } = await import("@/lib/auth/staff");
  await requireStaff();
}

async function runProductQuery<T>(operation: string, action: () => Promise<T>, context?: Record<string, string | number | undefined>): Promise<T> {
  const startedAt = Date.now();
  try {
    return await withTimeout(action(), PRODUCT_QUERY_TIMEOUT_MS, () => new ProductRepositoryTimeoutError());
  } catch (error) {
    logRepositoryFailure(operation, startedAt, error, context);
    throw toRepositoryError(error);
  }
}

export async function getProducts(filters: ProductFilters = {}): Promise<ProductListResult> {
  const result = await productRepository.searchProducts(normalizeFilters(filters));
  return {
    products: result.products,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    brands: result.brands
  };
}

export async function getProductsByCategory(category: ProductCategory, filters: Omit<ProductFilters, "category"> = {}) {
  return getProducts({ ...filters, category });
}

export async function getProductById(idOrSlug: string): Promise<Product | null> {
  return productRepository.getProductByIdOrSlug(idOrSlug);
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return productRepository.getFeaturedProducts(limit);
}

export async function getAdminProducts(): Promise<Product[]> {
  await assertPrivilegedMutation();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) {
    console.error("admin_products_query_failed", { code: error.code });
    throw new Error("Unable to load products.");
  }

  return hydrateProductRows((data ?? []) as ProductRow[], true);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const result = await productRepository.searchProducts({ category: product.category, pageSize: limit + 1 });
  return result.products.filter((item) => item.id !== product.id).slice(0, limit);
}

export async function searchProducts(query: string, limit = 6): Promise<Product[]> {
  if (!query.trim()) return [];
  const result = await productRepository.searchProducts({ query, pageSize: limit });
  return result.products;
}

export async function createProduct(input: unknown): Promise<Product> {
  await assertPrivilegedMutation();
  const parsed = productMutationSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      slug: parsed.slug,
      sku: parsed.sku || null,
      name: parsed.name,
      description: parsed.description,
      category: parsed.category,
      brand: parsed.brand,
      base_price: parsed.basePrice,
      image_url: "/placeholders/opticals.svg",
      stock_count: parsed.stockCount,
      is_active: parsed.isActive,
      featured: parsed.featured,
      metadata: {}
    })
    .select("*")
    .single();

  if (error) {
    if (isUniqueViolation(error)) throw new Error("Product ID or SKU already exists.");
    throw new Error("Unable to create product.");
  }
  const [product] = await hydrateProductRows([data as ProductRow], true);
  return product;
}

export async function updateProduct(id: string, input: unknown): Promise<Product> {
  await assertPrivilegedMutation();
  const parsed = productMutationSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("products")
    .update({
      slug: parsed.slug,
      sku: parsed.sku || null,
      name: parsed.name,
      description: parsed.description,
      category: parsed.category,
      brand: parsed.brand,
      base_price: parsed.basePrice,
      stock_count: parsed.stockCount,
      is_active: parsed.isActive,
      featured: parsed.featured
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (isUniqueViolation(error)) throw new Error("Product ID or SKU already exists.");
    throw new Error("Unable to update product.");
  }
  const [product] = await hydrateProductRows([data as ProductRow], true);
  return product;
}

export async function updateProductInventory(id: string, stockCount: number): Promise<void> {
  await assertPrivilegedMutation();
  if (!Number.isInteger(stockCount) || stockCount < 0) throw new Error("Stock must be a non-negative whole number.");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("products").update({ stock_count: stockCount }).eq("id", id);
  if (error) throw new Error("Unable to update product inventory.");
}

export async function setProductFlags(id: string, flags: { isActive?: boolean; featured?: boolean }): Promise<void> {
  await assertPrivilegedMutation();

  const updates: { is_active?: boolean; featured?: boolean } = {};
  if (typeof flags.isActive === "boolean") updates.is_active = flags.isActive;
  if (typeof flags.featured === "boolean") updates.featured = flags.featured;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("products").update(updates).eq("id", id);
  if (error) throw new Error("Unable to update product flags.");
}

export async function createProductVariant(input: unknown): Promise<ProductVariant> {
  await assertPrivilegedMutation();
  const parsed = productVariantMutationSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      product_id: parsed.productId,
      variant_name: parsed.variantName,
      sku: parsed.sku || null,
      attributes: parsed.attributes,
      price_modifier: parsed.priceModifier,
      stock_count: parsed.stockCount,
      is_active: parsed.isActive
    })
    .select("*")
    .single();

  if (error) {
    if (isUniqueViolation(error)) throw new Error("Variant SKU already exists.");
    throw new Error("Unable to create variant.");
  }

  const row = data as ProductVariantRow;
  return {
    id: row.id,
    productId: row.product_id,
    variantName: row.variant_name,
    sku: row.sku ?? "",
    attributes: row.attributes ?? {},
    priceModifier: row.price_modifier,
    stockCount: row.stock_count,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function updateProductVariant(id: string, input: unknown): Promise<void> {
  await assertPrivilegedMutation();
  const parsed = productVariantMutationSchema.parse(input);
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("product_variants")
    .update({
      variant_name: parsed.variantName,
      sku: parsed.sku || null,
      attributes: parsed.attributes,
      price_modifier: parsed.priceModifier,
      stock_count: parsed.stockCount,
      is_active: parsed.isActive
    })
    .eq("id", id)
    .eq("product_id", parsed.productId);

  if (error) {
    if (isUniqueViolation(error)) throw new Error("Variant SKU already exists.");
    throw new Error("Unable to update variant.");
  }
}

export async function uploadProductImage(productId: string, file: File, altText: string, sortOrder: number): Promise<void> {
  await assertPrivilegedMutation();
  if (!file || file.size === 0) throw new Error("Choose an image to upload.");
  if (file.size > 3 * 1024 * 1024) throw new Error("Product images must be 3MB or smaller.");
  if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.type)) {
    throw new Error("Upload a JPG, PNG, WebP or SVG image.");
  }

  const supabase = createSupabaseAdminClient();
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const storagePath = `products/${productId}/${Date.now()}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from("product-images").upload(storagePath, bytes, {
    contentType: file.type,
    upsert: false
  });

  if (uploadError) {
    console.error("product_image_upload_failed", { code: uploadError.name });
    throw new Error("Unable to upload product image.");
  }

  const { data: publicUrlData } = supabase.storage.from("product-images").getPublicUrl(storagePath);
  const publicUrl = publicUrlData.publicUrl;
  const { error: imageError } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: storagePath,
    alt_text: altText,
    sort_order: sortOrder
  });

  if (imageError) {
    console.error("product_image_record_failed", { code: imageError.code });
    throw new Error("Unable to save product image.");
  }

  const { error: productError } = await supabase.from("products").update({ image_url: publicUrl }).eq("id", productId);
  if (productError) {
    console.error("product_image_thumbnail_failed", { code: productError.code });
    throw new Error("Image uploaded, but the product thumbnail could not be updated.");
  }
}

export const productRepository: ProductRepository = {
  async getFeaturedProducts(limit = 8) {
    return runProductQuery("featured_products", async () => {
      const supabase = createSupabasePublicServerClient();
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .eq("featured", true)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return hydrateProductRows((data ?? []) as ProductRow[]);
    });
  },

  async searchProducts(input: ProductSearchInput) {
    return runProductQuery(
      "search_products",
      async () => applyLocalComputedFilters(await loadActiveProducts(input), input),
      {
        category: input.category,
        query: input.query,
        page: input.page
      }
    );
  },

  async getProductByIdOrSlug(idOrSlug: string) {
    return runProductQuery(
      "product_by_id_or_slug",
      async () => {
        const supabase = createSupabasePublicServerClient();
        const column = isUuid(idOrSlug) ? "id" : "slug";
        const { data, error } = await supabase.from("products").select("*").eq(column, idOrSlug).eq("is_active", true).maybeSingle();

        if (error) throw error;
        if (!data) return null;
        const [product] = await hydrateProductRows([data as ProductRow]);
        return product;
      },
      { idOrSlug }
    );
  }
};
