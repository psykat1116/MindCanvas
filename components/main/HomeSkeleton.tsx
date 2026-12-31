import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const ROWS = ["w-40", "w-56", "w-32", "w-48", "w-36"];

export const RecentPagesSkeleton = () => (
  <div
    role="status"
    aria-label="Loading recent pages"
    className="flex animate-appear gap-3 overflow-hidden pb-4 pt-1"
  >
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="h-52 w-48 shrink-0 overflow-hidden rounded-xl border bg-card"
      >
        <div className="canvas-dots h-16 border-b bg-sidebar" />
        <div className="space-y-2.5 p-3.5 pt-6">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    ))}
  </div>
);

export const PageTableSkeleton = () => (
  <div role="status" aria-label="Loading pages" className="animate-appear">
    <div className="flex h-10 gap-2 pb-2">
      <Skeleton className="h-8 w-10" />
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-8 w-20" />
    </div>
    <div className="border-t">
      {ROWS.map((width) => (
        <div key={width} className="flex h-12 items-center gap-3 border-b">
          <Skeleton className="h-5 w-5 shrink-0" />
          <Skeleton className={cn("h-4", width)} />
          <Skeleton className="ml-auto h-3.5 w-20" />
        </div>
      ))}
    </div>
  </div>
);

/** Stands in for the whole home page. */
const HomeSkeleton = () => (
  <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 md:pt-24">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <Skeleton className="h-10 w-64 max-w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
    <div className="mt-12">
      <Skeleton className="mb-3 h-5 w-28" />
      <RecentPagesSkeleton />
    </div>
    <div className="mt-12">
      <Skeleton className="mb-3 h-5 w-36" />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 rounded-lg" />
        ))}
      </div>
    </div>
    <div className="mt-12">
      <Skeleton className="mb-3 h-5 w-20" />
      <PageTableSkeleton />
    </div>
  </div>
);

export default HomeSkeleton;
