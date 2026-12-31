import { Skeleton } from "@/components/ui/skeleton";

const Field = () => (
  <div className="space-y-2.5">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-11 w-full" />
  </div>
);

/** Holds the form's place while Clerk loads, so the page doesn't jump. */
const AuthSkeleton = () => (
  <div role="status" aria-label="Loading form" className="w-full space-y-7">
    <div className="space-y-3">
      <Skeleton className="h-8 w-3/5" />
      <Skeleton className="h-4 w-4/5" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Skeleton className="h-11" />
      <Skeleton className="h-11" />
    </div>
    <div className="space-y-6">
      <Field />
      <Field />
    </div>
    <Skeleton className="h-11 w-full" />
  </div>
);

export default AuthSkeleton;
