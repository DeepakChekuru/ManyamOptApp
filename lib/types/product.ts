export type ProductCategory = "gadgets" | "watches" | "clocks" | "sunglasses" | "opticals";

export type ProductImage = {
  id: string;
  productId: string;
  storagePath: string;
  altText: string;
  sortOrder: number;
  publicUrl: string;
};

export type ProductVariant = {
  id: string;
  productId: string;
  variantName: string;
  sku: string;
  attributes: Record<string, string>;
  priceModifier: string;
  stockCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  description: string;
  category: ProductCategory;
  brand: string;
  basePrice: string;
  imageUrl: string;
  stockCount: number;
  isActive: boolean;
  featured: boolean;
  metadata: Record<string, string | number | boolean | string[]>;
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
};

export type ProductFilters = {
  category?: ProductCategory;
  query?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  brands?: string[];
  sort?: "relevance" | "price_asc" | "price_desc" | "newest";
  page?: number;
  pageSize?: number;
};

export type ProductListResult = {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  brands: string[];
};
