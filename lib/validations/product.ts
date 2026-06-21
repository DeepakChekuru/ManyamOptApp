import { z } from "zod";
import { categorySlugs } from "@/lib/constants/categories";

export const productCategorySchema = z.enum(categorySlugs as [string, ...string[]]);

export const productFilterSchema = z.object({
  q: z.string().trim().optional(),
  minPrice: z.string().trim().optional(),
  maxPrice: z.string().trim().optional(),
  inStock: z.enum(["true", "false"]).optional(),
  brand: z.union([z.string(), z.array(z.string())]).optional(),
  sort: z.enum(["relevance", "price_asc", "price_desc", "newest"]).default("relevance"),
  page: z.coerce.number().int().positive().default(1)
});

export const productIdentifierSchema = z
  .string()
  .trim()
  .min(2, "Enter a public product identifier")
  .max(80, "Product ID is too long")
  .refine((value) => !/^https?:\/\//i.test(value), "Enter only the product ID, not a full URL")
  .refine((value) => !/(^|\/)shop\/product\//i.test(value), "Enter only the product ID, not a product page path")
  .refine((value) => !value.startsWith("/"), "Enter only the product ID, not a URL path")
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, "Use letters, numbers, dots, underscores or hyphens only");

export const productMutationSchema = z.object({
  name: z.string().trim().min(2),
  slug: productIdentifierSchema,
  sku: z.string().trim().optional(),
  brand: z.string().trim().min(1),
  category: productCategorySchema,
  basePrice: z.string().regex(/^\d+(\.\d{1,2})?$/),
  stockCount: z.coerce.number().int().min(0),
  description: z.string().trim().min(10),
  isActive: z.boolean().default(true),
  featured: z.boolean().default(false)
});

export const productVariantMutationSchema = z.object({
  productId: z.string().uuid(),
  variantName: z.string().trim().min(1, "Enter the variant name"),
  sku: z.string().trim().optional(),
  attributes: z
    .string()
    .trim()
    .optional()
    .transform((value, context) => {
      if (!value) return {};
      try {
        const parsed = JSON.parse(value) as unknown;
        if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
          context.addIssue({ code: "custom", message: "Variant attributes must be a JSON object" });
          return z.NEVER;
        }
        return parsed as Record<string, string>;
      } catch {
        context.addIssue({ code: "custom", message: "Variant attributes must be valid JSON" });
        return z.NEVER;
      }
    }),
  priceModifier: z.string().trim().regex(/^-?\d+(\.\d{1,2})?$/, "Enter a valid price modifier"),
  stockCount: z.coerce.number().int().min(0),
  isActive: z.boolean().default(true)
});
