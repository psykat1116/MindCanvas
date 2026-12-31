import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const WIDTHS = ["w-2/5", "w-3/5", "w-1/3", "w-1/2"];

/** Rows of an icon and a title, for the search and trash dialogs. */
const ListSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="animate-appear p-3">
    {WIDTHS.map((width) => (
      <div key={width} className="flex h-11 items-center gap-3 px-1">
        <Skeleton className="h-5 w-5 shrink-0" />
        <Skeleton className={cn("h-4", width)} />
      </div>
    ))}
  </div>
);

export default ListSkeleton;
