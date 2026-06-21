import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryLoading() {
  return (
    <div className="page-container py-8">
      <Skeleton className="h-9 w-64" />
      <div className="mt-6 grid gap-6 md:grid-cols-[280px_1fr]">
        <Skeleton className="hidden h-96 md:block" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-72" />)}
        </div>
      </div>
    </div>
  );
}
