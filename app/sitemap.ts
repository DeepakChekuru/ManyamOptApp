import type { MetadataRoute } from "next";
import { productCategories } from "@/lib/constants/categories";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();

  return [
    "",
    "/cart",
    "/checkout",
    "/track",
    "/book",
    ...productCategories.map((category) => `/shop/${category.slug}`)
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now
  }));
}
