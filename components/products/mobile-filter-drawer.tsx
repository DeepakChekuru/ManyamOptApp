"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProductFilters } from "@/components/products/product-filters";

export function MobileFilterDrawer({
  brands,
  searchParams
}: {
  brands: string[];
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Button variant="secondary" className="w-full" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="mr-2 h-4 w-4" aria-hidden />
        Filters
      </Button>
      <Dialog open={open} title="Filter products" onClose={() => setOpen(false)}>
        <ProductFilters brands={brands} searchParams={searchParams} />
      </Dialog>
    </div>
  );
}
