import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const LINES = ["w-11/12", "w-full", "w-4/5", "w-2/5"];

/** Stands in for the text of a page. Lines up with the real editor. */
export const EditorSkeleton = () => (
  <div
    role="status"
    aria-label="Loading page"
    className="animate-appear space-y-9 px-[54px] pt-2"
  >
    {[0, 1].map((paragraph) => (
      <div key={paragraph} className="space-y-3.5">
        {LINES.map((width) => (
          <Skeleton key={width} className={cn("h-4", width)} />
        ))}
      </div>
    ))}
  </div>
);

/** Stands in for a whole page, without its header. */
const PageSkeleton = () => (
  <div className="animate-appear">
    <div className="h-[12vh]" />
    <div className="mx-auto md:max-w-3xl lg:max-w-4xl">
      <div className="px-[54px] pb-6 pt-[76px]">
        <Skeleton className="h-11 w-3/5" />
      </div>
      <EditorSkeleton />
    </div>
  </div>
);

export default PageSkeleton;
