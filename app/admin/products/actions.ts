"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/staff";
import {
  createProduct,
  createProductVariant,
  setProductFlags,
  updateProduct,
  updateProductInventory,
  updateProductVariant,
  uploadProductImage
} from "@/lib/repositories/products";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function productPayload(formData: FormData) {
  return {
    name: value(formData, "name"),
    slug: value(formData, "slug"),
    sku: value(formData, "sku"),
    brand: value(formData, "brand"),
    category: value(formData, "category"),
    basePrice: value(formData, "basePrice"),
    stockCount: value(formData, "stockCount"),
    description: value(formData, "description"),
    isActive: formData.get("isActive") === "on",
    featured: formData.get("featured") === "on"
  };
}

function actionErrorMessage(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

function revalidateProductPaths(category: string, slug: string) {
  revalidatePath("/");
  revalidatePath("/admin/products");
  revalidatePath(`/shop/${category}`);
  if (slug) revalidatePath(`/shop/product/${slug}`);
}

export async function createProductAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await createProduct(productPayload(formData));
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Product created.";
  } catch (error) {
    console.error("admin_create_product_failed", error);
    return actionErrorMessage(error, "Unable to create product.");
  }
}

export async function updateProductAction(previousState: string, formData: FormData) {
  await requireStaff();
  const id = value(formData, "id");
  try {
    await updateProduct(id, productPayload(formData));
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Product updated.";
  } catch (error) {
    console.error("admin_update_product_failed", error);
    return actionErrorMessage(error, "Unable to update product.");
  }
}

export async function updateInventoryAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await updateProductInventory(value(formData, "id"), Number(value(formData, "stockCount")));
    revalidatePath("/admin/products");
    revalidatePath(`/shop/product/${value(formData, "slug")}`);
    return "Inventory updated.";
  } catch (error) {
    console.error("admin_inventory_update_failed", error);
    return actionErrorMessage(error, "Unable to update inventory.");
  }
}

export async function setProductFlagsAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await setProductFlags(value(formData, "id"), {
      isActive: formData.get("isActive") === "true" ? true : formData.get("isActive") === "false" ? false : undefined,
      featured: formData.get("featured") === "true" ? true : formData.get("featured") === "false" ? false : undefined
    });
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Product flags updated.";
  } catch (error) {
    console.error("admin_product_flags_failed", error);
    return actionErrorMessage(error, "Unable to update product.");
  }
}

function variantPayload(formData: FormData) {
  return {
    productId: value(formData, "productId"),
    variantName: value(formData, "variantName"),
    sku: value(formData, "sku"),
    attributes: value(formData, "attributes"),
    priceModifier: value(formData, "priceModifier"),
    stockCount: value(formData, "stockCount"),
    isActive: formData.get("isActive") === "on"
  };
}

export async function createProductVariantAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await createProductVariant(variantPayload(formData));
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Variant created.";
  } catch (error) {
    console.error("admin_create_variant_failed", error);
    return actionErrorMessage(error, "Unable to create variant.");
  }
}

export async function updateProductVariantAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    await updateProductVariant(value(formData, "variantId"), variantPayload(formData));
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Variant updated.";
  } catch (error) {
    console.error("admin_update_variant_failed", error);
    return actionErrorMessage(error, "Unable to update variant.");
  }
}

export async function uploadProductImageAction(previousState: string, formData: FormData) {
  await requireStaff();
  try {
    const file = formData.get("image");
    if (!(file instanceof File)) {
      return "Choose an image to upload.";
    }

    await uploadProductImage(value(formData, "productId"), file, value(formData, "altText"), Number(value(formData, "sortOrder") || "0"));
    revalidateProductPaths(value(formData, "category"), value(formData, "slug"));
    return "Image uploaded.";
  } catch (error) {
    console.error("admin_upload_product_image_failed", error);
    return actionErrorMessage(error, "Unable to upload product image.");
  }
}
