import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-primary/[0.07] dark:bg-primary/10", className)}
      {...props}
    />
  )
}

export { Skeleton }
