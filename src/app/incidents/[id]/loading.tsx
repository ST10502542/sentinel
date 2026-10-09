import { AnalystSkeleton } from "@/components/app/analyst-panel";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading incident">
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-[22px] w-20" />
          <Skeleton className="h-[22px] w-24" />
        </div>
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="surface min-w-0 space-y-3 p-4 sm:p-5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-full max-w-md" />
          ))}
        </div>
        <div className="surface min-w-0 space-y-3 p-4 sm:p-5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>
        <div className="min-w-0 space-y-4 self-start lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <div className="surface space-y-3 p-4 sm:p-5">
            <Skeleton className="h-3 w-28" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-8" />
              ))}
            </div>
          </div>
          <AnalystSkeleton />
        </div>
        <div className="surface min-w-0 divide-y divide-border">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex min-h-14 items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
