"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartLine } from "@/lib/types/order";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatCurrency, multiplyMoney } from "@/lib/utils/currency";

export function CartItem({ item }: { item: CartLine }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <article className="grid grid-cols-[88px_1fr] gap-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
      <Image
        src={item.imageUrl}
        alt={item.productName}
        width={88}
        height={88}
        className="rounded-md bg-[var(--muted)] object-cover"
        style={{ width: 88, height: 88 }}
      />
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href={`/shop/product/${item.productId}`} className="font-medium hover:underline">{item.productName}</Link>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{item.brand}{item.variantName ? ` - ${item.variantName}` : ""}</p>
            {item.prescription && item.prescription.inputMethod !== "none" ? (
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">Prescription: {item.prescription.inputMethod.replaceAll("_", " ")}</p>
            ) : null}
          </div>
          <Button variant="ghost" size="sm" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.productName}`}>
            <Trash2 className="h-4 w-4" aria-hidden />
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-md border border-[var(--border)]">
            <Button variant="ghost" size="sm" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity">
              <Minus className="h-4 w-4" aria-hidden />
            </Button>
            <span className="min-w-10 text-center text-sm">{item.quantity}</span>
            <Button variant="ghost" size="sm" onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase quantity">
              <Plus className="h-4 w-4" aria-hidden />
            </Button>
          </div>
          <p className="font-semibold">{formatCurrency(multiplyMoney(item.unitPrice, item.quantity))}</p>
        </div>
      </div>
    </article>
  );
}
