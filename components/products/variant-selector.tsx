"use client";

import type { ProductVariant } from "@/lib/types/product";
import { cn } from "@/lib/utils/cn";
import { formatCurrency, getVariantPrice } from "@/lib/utils/currency";

export function VariantSelector({
  basePrice,
  variants,
  selectedVariantId,
  onSelect
}: {
  basePrice: string;
  variants: ProductVariant[];
  selectedVariantId?: string;
  onSelect: (variantId: string) => void;
}) {
  if (variants.length === 0) return null;

  return (
    <fieldset>
      <legend className="text-sm font-medium">Choose variant</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {variants.map((variant) => {
          const unavailable = !variant.isActive || variant.stockCount < 1;
          return (
            <button
              type="button"
              key={variant.id}
              disabled={unavailable}
              onClick={() => onSelect(variant.id)}
              className={cn(
                "rounded-md border border-[var(--border)] p-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50",
                selectedVariantId === variant.id && "border-[var(--primary)] bg-[var(--accent)]"
              )}
            >
              <span className="block font-medium">{variant.variantName}</span>
              <span className="mt-1 block text-[var(--muted-foreground)]">{formatCurrency(getVariantPrice(basePrice, variant.priceModifier))}</span>
              <span className="mt-1 block text-xs">{variant.stockCount > 0 ? `${variant.stockCount} available` : "Out of stock"}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
