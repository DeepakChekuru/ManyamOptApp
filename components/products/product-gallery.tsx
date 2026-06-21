import Image from "next/image";
import type { Product } from "@/lib/types/product";

export function ProductGallery({ product }: { product: Product }) {
  const images = product.images.length > 0 ? product.images : [{ id: product.id, publicUrl: product.imageUrl, altText: product.name }];

  return (
    <div className="space-y-3">
      <Image
        src={images[0].publicUrl}
        alt={images[0].altText}
        width={760}
        height={620}
        priority
        className="aspect-[4/3] w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] object-cover"
        style={{ height: "auto" }}
      />
      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image) => (
            <Image
              key={image.id}
              src={image.publicUrl}
              alt={image.altText}
              width={160}
              height={120}
              className="rounded-md border border-[var(--border)]"
              style={{ width: "100%", height: "auto" }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
