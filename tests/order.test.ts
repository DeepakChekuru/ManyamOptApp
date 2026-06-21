import { describe, expect, it, vi } from "vitest";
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
    "00000000-0000-0000-0000-000000000102": createProduct({
      id: "00000000-0000-0000-0000-000000000102",
      slug: "fast-charge-kit",
      name: "33W Fast Charge Kit",
      basePrice: "1299.00",
      stockCount: 16
    }),
    "00000000-0000-0000-0000-000000000101": createProduct({
      id: "00000000-0000-0000-0000-000000000101",
      slug: "phone-pro-128",
      name: "Astra Phone Pro",
      basePrice: "18999.00",
      stockCount: 0,
      variants: [
        {
          id: "00000000-0000-0000-0000-000000000111",
          productId: "00000000-0000-0000-0000-000000000101",
          variantName: "256GB / Blue",
          sku: "MOB-PRO-256-BLU",
          attributes: { storage: "256GB", color: "Blue" },
          priceModifier: "3000.00",
          stockCount: 2,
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

import { recalculateOrderTotals } from "@/lib/repositories/orders";

describe("order server-side recalculation", () => {
  it("recalculates totals from authoritative product prices", async () => {
    const result = await recalculateOrderTotals([
      {
        productId: "00000000-0000-0000-0000-000000000102",
        quantity: 2
      },
      {
        productId: "00000000-0000-0000-0000-000000000101",
        variantId: "00000000-0000-0000-0000-000000000111",
        quantity: 1
      }
    ]);

    expect(result.subtotal).toBe("24597.00");
    expect(result.total).toBe("24597.00");
  });
});
