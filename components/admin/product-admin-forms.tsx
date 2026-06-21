"use client";

import { useActionState } from "react";
import {
  createProductAction,
  createProductVariantAction,
  setProductFlagsAction,
  updateInventoryAction,
  updateProductAction,
  updateProductVariantAction,
  uploadProductImageAction
} from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Product, ProductVariant } from "@/lib/types/product";

const initialState = "";

export function ProductCreateForm() {
  const [message, action, pending] = useActionState(createProductAction, initialState);
  return (
    <form action={action} className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-2">
      <ProductFields />
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>Add product</Button>
        {message ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

export function ProductEditForm({ product }: { product: Product }) {
  const [message, action, pending] = useActionState(updateProductAction, initialState);
  return (
    <form action={action} className="mt-4 grid gap-3 rounded-md border border-[var(--border)] p-3 md:grid-cols-2">
      <input type="hidden" name="id" value={product.id} />
      <ProductFields product={product} />
      <div className="md:col-span-2">
        <Button type="submit" variant="secondary" disabled={pending}>Save product</Button>
        {message ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

export function InventoryQuickForm({ product }: { product: Product }) {
  const [message, action, pending] = useActionState(updateInventoryAction, initialState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="id" value={product.id} />
      <input type="hidden" name="slug" value={product.slug} />
      <label className="text-sm font-medium">
        Stock
        <Input className="mt-1 w-24" name="stockCount" type="number" min={0} defaultValue={product.stockCount} />
      </label>
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>Update</Button>
      {message ? <span className="text-xs text-[var(--muted-foreground)]">{message}</span> : null}
    </form>
  );
}

export function ProductFlagForm({ product, type }: { product: Product; type: "active" | "featured" }) {
  const [message, action, pending] = useActionState(setProductFlagsAction, initialState);
  const nextValue = type === "active" ? !product.isActive : !product.featured;
  return (
    <form action={action}>
      <input type="hidden" name="id" value={product.id} />
      <input type="hidden" name="category" value={product.category} />
      <input type="hidden" name="slug" value={product.slug} />
      <input type="hidden" name={type === "active" ? "isActive" : "featured"} value={String(nextValue)} />
      <Button type="submit" size="sm" variant="secondary" disabled={pending}>
        {type === "active" ? (product.isActive ? "Deactivate" : "Activate") : product.featured ? "Unfeature" : "Feature"}
      </Button>
      {message ? <span className="sr-only">{message}</span> : null}
    </form>
  );
}

export function ProductVariantCreateForm({ product }: { product: Product }) {
  const [message, action, pending] = useActionState(createProductVariantAction, initialState);
  return (
    <form action={action} className="grid gap-3 rounded-md border border-dashed border-[var(--border)] p-3 md:grid-cols-5">
      <ProductContextFields product={product} />
      <VariantFields />
      <div className="md:col-span-5">
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>Add variant</Button>
        {message ? <p className="mt-2 text-xs text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

export function ProductVariantEditForm({ product, variant }: { product: Product; variant: ProductVariant }) {
  const [message, action, pending] = useActionState(updateProductVariantAction, initialState);
  return (
    <form action={action} className="grid gap-2 rounded-md border border-[var(--border)] p-3 md:grid-cols-5">
      <ProductContextFields product={product} />
      <input type="hidden" name="variantId" value={variant.id} />
      <VariantFields variant={variant} />
      <div className="md:col-span-5">
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>Save variant</Button>
        {message ? <p className="mt-2 text-xs text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

export function ProductImageUploadForm({ product }: { product: Product }) {
  const [message, action, pending] = useActionState(uploadProductImageAction, initialState);
  return (
    <form action={action} encType="multipart/form-data" className="grid gap-3 rounded-md border border-dashed border-[var(--border)] p-3 md:grid-cols-[1fr_1fr_120px]">
      <ProductContextFields product={product} />
      <label className="text-sm font-medium">
        Image file
        <Input className="mt-1" name="image" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" required />
      </label>
      <label className="text-sm font-medium">
        Alt text
        <Input className="mt-1" name="altText" defaultValue={product.name} required />
      </label>
      <label className="text-sm font-medium">
        Sort order
        <Input className="mt-1" name="sortOrder" type="number" defaultValue={product.images.length + 1} min={0} />
      </label>
      <div className="md:col-span-3">
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>Upload image</Button>
        {message ? <p className="mt-2 text-xs text-[var(--muted-foreground)]">{message}</p> : null}
      </div>
    </form>
  );
}

function ProductContextFields({ product }: { product: Product }) {
  return (
    <>
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="category" value={product.category} />
      <input type="hidden" name="slug" value={product.slug} />
    </>
  );
}

function ProductFields({ product }: { product?: Product }) {
  return (
    <>
      <label className="text-sm font-medium">
        Name
        <Input className="mt-1" name="name" defaultValue={product?.name ?? ""} required minLength={2} />
      </label>
      <label className="text-sm font-medium">
        Product ID
        <Input className="mt-1" name="slug" defaultValue={product?.slug ?? ""} required minLength={2} placeholder="P000000002" />
      </label>
      <label className="text-sm font-medium">
        SKU
        <Input className="mt-1" name="sku" defaultValue={product?.sku ?? ""} />
      </label>
      <label className="text-sm font-medium">
        Brand
        <Input className="mt-1" name="brand" defaultValue={product?.brand ?? ""} required />
      </label>
      <label className="text-sm font-medium">
        Category
        <Select className="mt-1" name="category" defaultValue={product?.category ?? "gadgets"}>
          <option value="gadgets">Gadgets</option>
          <option value="watches">Watches</option>
          <option value="clocks">Clocks</option>
          <option value="sunglasses">Sunglasses</option>
          <option value="opticals">Opticals</option>
        </Select>
      </label>
      <label className="text-sm font-medium">
        Base price
        <Input className="mt-1" name="basePrice" defaultValue={product?.basePrice ?? ""} inputMode="decimal" required />
      </label>
      <label className="text-sm font-medium">
        Stock
        <Input className="mt-1" name="stockCount" defaultValue={product?.stockCount ?? 0} type="number" min={0} required />
      </label>
      <div className="flex items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} />
          Active
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
          Featured
        </label>
      </div>
      <label className="text-sm font-medium md:col-span-2">
        Description
        <Textarea className="mt-1" name="description" defaultValue={product?.description ?? ""} required minLength={10} />
      </label>
    </>
  );
}

function VariantFields({ variant }: { variant?: ProductVariant }) {
  return (
    <>
      <label className="text-sm font-medium">
        Variant name
        <Input className="mt-1" name="variantName" defaultValue={variant?.variantName ?? ""} required />
      </label>
      <label className="text-sm font-medium">
        SKU
        <Input className="mt-1" name="sku" defaultValue={variant?.sku ?? ""} />
      </label>
      <label className="text-sm font-medium">
        Price modifier
        <Input className="mt-1" name="priceModifier" defaultValue={variant?.priceModifier ?? "0.00"} inputMode="decimal" required />
      </label>
      <label className="text-sm font-medium">
        Stock
        <Input className="mt-1" name="stockCount" type="number" min={0} defaultValue={variant?.stockCount ?? 0} required />
      </label>
      <label className="flex items-center gap-2 self-end text-sm font-medium">
        <input type="checkbox" name="isActive" defaultChecked={variant?.isActive ?? true} />
        Active
      </label>
      <label className="text-sm font-medium md:col-span-5">
        Attributes JSON optional
        <Textarea className="mt-1" name="attributes" defaultValue={variant ? JSON.stringify(variant.attributes) : ""} placeholder='{"color":"Black"}' />
      </label>
    </>
  );
}
