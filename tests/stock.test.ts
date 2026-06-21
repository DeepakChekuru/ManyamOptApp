import { describe, expect, it, vi } from "vitest";
import { canAddCartLine } from "@/components/cart/cart-provider";
import type { Product } from "@/lib/types/product";

vi.mock("@/lib/repositories/products", () => {
  const createProduct = (overrides: Partial<Product>): Product => ({
    id: "00000000-0000-0000-0000-000000000000",
    slug: "product",
    sku: null,
    name: "Product",
    description: "Test product",
    category: "gadgets",
    brand: "Manyam",
    basePrice: "0.00",
    imageUrl: "/placeholders/gadgets.svg",
    stockCount: 1,
    isActive: true,
    featured: false,
    metadata: {},
    images: [],
    variants: [],
    createdAt: "2099-01-01T00:00:00.000Z",
    updatedAt: "2099-01-01T00:00:00.000Z",
    ...overrides
  });

  const products: Record<string, Product> = {
    "00000000-0000-0000-0000-000000000801": createProduct({
      id: "00000000-0000-0000-0000-000000000801",
      slug: "clear-case-bundle",
      name: "Clear Case Bundle",
      basePrice: "499.00",
      stockCount: 0
    }),
    "00000000-0000-0000-0000-000000000101": createProduct({
      id: "00000000-0000-0000-0000-000000000101",
      slug: "phone-pro-128",
      name: "Astra Phone Pro",
      basePrice: "18999.00",
      stockCount: 0,
      variants: [
        {
          id: "00000000-0000-0000-0000-000000000112",
          productId: "00000000-0000-0000-0000-000000000101",
          variantName: "128GB / Silver",
          sku: "MOB-PRO-128-SLV",
          attributes: { storage: "128GB", color: "Silver" },
          priceModifier: "0.00",
          stockCount: 0,
          isActive: true,
          createdAt: "2099-01-01T00:00:00.000Z",
          updatedAt: "2099-01-01T00:00:00.000Z"
        }
      ]
    })
  };

  return {
    getProductById: vi.fn(async (id: string) => products[id] ?? null)
  };
});

import { resolveCartLines } from "@/lib/repositories/orders";

describe("stock enforcement", () => {
  it("rejects out-of-stock simple products during checkout recalculation", async () => {
    await expect(resolveCartLines([{ productId: "00000000-0000-0000-0000-000000000801", quantity: 1 }])).rejects.toThrow("does not have enough stock");
  });

  it("rejects out-of-stock variants during checkout recalculation", async () => {
    await expect(
      resolveCartLines([
        {
          productId: "00000000-0000-0000-0000-000000000101",
          variantId: "00000000-0000-0000-0000-000000000112",
          quantity: 1
        }
      ])
    ).rejects.toThrow("does not have enough stock");
  });

  it("rejects quantities above available stock in the cart boundary", () => {
    expect(canAddCartLine({ quantity: 3, stockCount: 2 })).toBe(false);
    expect(canAddCartLine({ quantity: 2, stockCount: 2 })).toBe(true);
    expect(canAddCartLine({ quantity: 1, stockCount: 0 })).toBe(false);
  });
});
