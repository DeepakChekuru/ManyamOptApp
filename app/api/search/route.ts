import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/repositories/products";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const suggestions = (await searchProducts(query, 6)).map((product) => ({
    id: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category
  }));

  return NextResponse.json({ suggestions });
}
