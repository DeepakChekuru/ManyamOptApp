import type { ProductCategory } from "@/lib/types/product";

export type CategoryConfig = {
  slug: ProductCategory;
  label: string;
  shortLabel: string;
  description: string;
};

export const productCategories: CategoryConfig[] = [
  {
    slug: "gadgets",
    label: "Mobile Phones & Accessories",
    shortLabel: "Gadgets",
    description: "Phones and accessories with storage, RAM and colour variants."
  },
  {
    slug: "watches",
    label: "Watches",
    shortLabel: "Watches",
    description: "Daily wear, formal and gift-ready watches."
  },
  {
    slug: "clocks",
    label: "Wall Clocks",
    shortLabel: "Clocks",
    description: "Readable wall clocks for homes, shops and offices."
  },
  {
    slug: "sunglasses",
    label: "Sunglasses",
    shortLabel: "Sunglasses",
    description: "UV-protection sunglasses in classic and modern styles."
  },
  {
    slug: "opticals",
    label: "Opticals & Frames",
    shortLabel: "Opticals",
    description: "Frames and eyeglasses with prescription collection options."
  }
];

export const categorySlugs = productCategories.map((category) => category.slug);

export function isProductCategory(value: string): value is ProductCategory {
  return categorySlugs.includes(value as ProductCategory);
}

export function getCategoryConfig(category: ProductCategory): CategoryConfig {
  return productCategories.find((item) => item.slug === category) ?? productCategories[0];
}
