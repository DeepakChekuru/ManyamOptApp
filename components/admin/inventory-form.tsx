"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Product } from "@/lib/types/product";

export function InventoryForm({ product }: { product?: Product }) {
  return (
    <form className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-2">
      <label className="text-sm font-medium">
        Product name
        <Input className="mt-1" defaultValue={product?.name ?? ""} placeholder="Product name" />
      </label>
      <label className="text-sm font-medium">
        Category
        <Select className="mt-1" defaultValue={product?.category ?? "gadgets"}>
          <option value="gadgets">Gadgets</option>
          <option value="watches">Watches</option>
          <option value="clocks">Clocks</option>
          <option value="sunglasses">Sunglasses</option>
          <option value="opticals">Opticals</option>
        </Select>
      </label>
      <label className="text-sm font-medium">
        Base price
        <Input className="mt-1" defaultValue={product?.basePrice ?? ""} inputMode="decimal" />
      </label>
      <label className="text-sm font-medium">
        Stock
        <Input className="mt-1" defaultValue={product?.stockCount ?? 0} type="number" min={0} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" defaultChecked={product?.isActive ?? true} />
        Active
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" defaultChecked={product?.featured ?? false} />
        Featured
      </label>
      <div className="md:col-span-2">
        <Button type="button" variant="secondary">Save draft in live repository</Button>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">Use product management actions to persist inventory changes.</p>
      </div>
    </form>
  );
}
