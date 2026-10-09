import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
        <div className="surface col-span-2 flex min-h-28 items-center gap-5 p-4 sm:p-5 md:col-span-4 xl:col-span-1">
          <Skeleton className="size-22 rounded-full sm:size-28" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-28" />
          </div>
        </div>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="surface flex min-h-28 flex-col gap-3 p-4 sm:p-5">
            <div className="min-h-8">
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-8 w-16" />
            <Skeleton className="mt-auto h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="surface divide-y divide-border">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex min-h-14 items-center gap-4 px-4 py-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}
