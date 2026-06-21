"use client";

import { ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VariantSelector } from "@/components/products/variant-selector";
import { PrescriptionForm } from "@/components/optical/prescription-form";
import { useCart } from "@/components/cart/cart-provider";
import type { PrescriptionValues } from "@/lib/types/order";
import type { Product } from "@/lib/types/product";
import { formatCurrency, getVariantPrice } from "@/lib/utils/currency";
import { prescriptionSchema } from "@/lib/validations/prescription";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const firstVariant = product.variants.find((variant) => variant.isActive && variant.stockCount > 0);
  const [selectedVariantId, setSelectedVariantId] = useState(firstVariant?.id);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [prescription, setPrescription] = useState<PrescriptionValues>({ inputMethod: product.category === "opticals" ? "provide_later" : "none" });
  const { addItem } = useCart();

  const selectedVariant = useMemo(
    () => product.variants.find((variant) => variant.id === selectedVariantId),
    [product.variants, selectedVariantId]
  );
  const stockCount = selectedVariant ? selectedVariant.stockCount : product.stockCount;
  const unitPrice = getVariantPrice(product.basePrice, selectedVariant?.priceModifier);
  const isOutOfStock = stockCount < 1;

  function handleAdd() {
    setMessage("");
    if (product.variants.length > 0 && !selectedVariant) {
      setMessage("Choose an available variant before adding this product.");
      return;
    }
    if (isOutOfStock) {
      setMessage("This product is currently out of stock.");
      return;
    }
    let prescriptionForCart: PrescriptionValues = { inputMethod: "none" };
    if (product.category === "opticals") {
      const parsedPrescription = prescriptionSchema.safeParse(prescription);
      if (!parsedPrescription.success) {
        setMessage(parsedPrescription.error.issues[0]?.message ?? "Check the prescription details.");
        return;
      }
      prescriptionForCart = parsedPrescription.data;
    }

    const added = addItem({
      key: `${product.id}:${selectedVariant?.id ?? "base"}:${JSON.stringify(prescriptionForCart)}`,
      productId: product.id,
      variantId: selectedVariant?.id,
      quantity,
      prescription: prescriptionForCart,
      productName: product.name,
      brand: product.brand,
      category: product.category,
      imageUrl: product.imageUrl,
      variantName: selectedVariant?.variantName,
      unitPrice,
      stockCount
    });
    setMessage(added ? "Added to cart." : "Unable to add this quantity because stock is unavailable.");
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-[var(--muted-foreground)]">Price</p>
        <p className="text-3xl font-bold">{formatCurrency(unitPrice)}</p>
        <p className={stockCount > 0 ? "mt-1 text-sm text-[var(--primary)]" : "mt-1 text-sm text-[var(--danger)]"}>
          {stockCount > 0 ? `${stockCount} available` : "Out of stock"}
        </p>
      </div>
      <VariantSelector basePrice={product.basePrice} variants={product.variants} selectedVariantId={selectedVariantId} onSelect={setSelectedVariantId} />
      {!isOutOfStock ? (
        <label className="block text-sm font-medium">
          Quantity
          <Input
            className="mt-1 max-w-32"
            type="number"
            min={1}
            max={Math.max(stockCount, 1)}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
        </label>
      ) : null}
      {product.category === "opticals" ? <PrescriptionForm value={prescription} onChange={setPrescription} /> : null}
      <Button className="w-full" size="lg" onClick={handleAdd} disabled={isOutOfStock}>
        <ShoppingCart className="mr-2 h-5 w-5" aria-hidden />
        {isOutOfStock ? "Out of stock" : "Add to cart"}
      </Button>
      {message ? <p className="text-sm text-[var(--muted-foreground)]" role="status">{message}</p> : null}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--card)] p-3 md:hidden">
        <Button className="w-full" onClick={handleAdd} disabled={isOutOfStock}>
          {isOutOfStock ? "Out of stock" : `Add to cart - ${formatCurrency(unitPrice)}`}
        </Button>
      </div>
    </div>
  );
}
