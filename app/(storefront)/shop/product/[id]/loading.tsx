import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <div className="page-container py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <Skeleton className="h-[420px]" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-28" />
          <Skeleton className="h-12 w-40" />
          <Skeleton className="h-44" />
        </div>
      </div>
    </div>
  );
}
