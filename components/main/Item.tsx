import Link from "next/link";
import { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemProps {
  label: string;
  icon: LucideIcon;
  /** Renders a link when set, otherwise a button. */
  href?: string;
  onClick?: () => void;
  active?: boolean;
  shortcut?: string;
}

/** A plain sidebar entry, such as Search or Settings. */
const Item = ({ label, icon: Icon, href, onClick, active, shortcut }: ItemProps) => {
  const className = cn(
    "flex min-h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm text-muted-foreground outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring max-md:min-h-11",
    active && "bg-foreground/[0.07] font-medium text-foreground"
  );
  const content = (
    <>
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{label}</span>
      {shortcut && (
        <kbd className="font-sans text-xs text-muted-foreground max-md:hidden">
          {shortcut}
        </kbd>
      )}
    </>
  );

  return href ? (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
};

Item.Skeleton = function ItemSkeleton({
  level = 0,
  className = "w-2/5",
}: {
  level?: number;
  /** Sets the width, so a list of them looks like real titles. */
  className?: string;
}) {
  return (
    <div
      style={{ paddingLeft: `${level * 14 + 8}px` }}
      className="flex h-8 items-center gap-x-2"
    >
      <Skeleton className="h-4 w-4" />
      <Skeleton className={cn("h-3.5", className)} />
    </div>
  );
};

export default Item;
