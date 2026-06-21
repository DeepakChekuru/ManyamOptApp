import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function ProductFilters({
  brands,
  searchParams
}: {
  brands: string[];
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const selectedBrands = new Set(Array.isArray(searchParams.brand) ? searchParams.brand : searchParams.brand ? [searchParams.brand] : []);

  return (
    <form className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4" action="">
      <div>
        <label className="text-sm font-medium" htmlFor="q">Search</label>
        <Input id="q" name="q" defaultValue={String(searchParams.q ?? "")} placeholder="Name or brand" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium" htmlFor="minPrice">Min price</label>
          <Input id="minPrice" name="minPrice" inputMode="decimal" defaultValue={String(searchParams.minPrice ?? "")} />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="maxPrice">Max price</label>
          <Input id="maxPrice" name="maxPrice" inputMode="decimal" defaultValue={String(searchParams.maxPrice ?? "")} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="sort">Sort</label>
        <Select id="sort" name="sort" defaultValue={String(searchParams.sort ?? "relevance")}>
          <option value="relevance">Relevance</option>
          <option value="price_asc">Price ascending</option>
          <option value="price_desc">Price descending</option>
          <option value="newest">Newest</option>
        </Select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="inStock" value="true" defaultChecked={searchParams.inStock === "true"} />
        In stock only
      </label>
      {brands.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-medium">Brands</legend>
          <div className="mt-2 space-y-2">
            {brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="brand" value={brand} defaultChecked={selectedBrands.has(brand)} />
                {brand}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <Button type="submit" className="w-full">Apply filters</Button>
    </form>
  );
}
