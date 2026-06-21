import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="page-container py-16">
      <h1 className="text-2xl font-semibold">Product not found</h1>
      <p className="mt-2 text-[var(--muted-foreground)]">This product is unavailable or inactive.</p>
      <Link href="/" className={buttonStyles({ className: "mt-5" })}>Continue shopping</Link>
    </div>
  );
}
