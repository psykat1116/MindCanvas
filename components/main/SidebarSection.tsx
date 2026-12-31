"use client";
import { ChevronRight } from "lucide-react";
import { useLocalStorage } from "usehooks-ts";

import { cn } from "@/lib/utils";
import Collapse from "@/components/Collapse";

interface SidebarSectionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  action?: React.ReactNode;
}

/** A titled part of the sidebar that can be folded away. */
const SidebarSection = ({
  title,
  action,
  children,
  className,
  ...props
}: SidebarSectionProps) => {
  const [isOpen, setIsOpen] = useLocalStorage(
    `mindcanvas-section-${title.toLowerCase()}`,
    true
  );

  return (
    <section>
      <div
        className={cn(
          "group/section mb-0.5 flex h-8 items-center justify-between rounded-md pr-1",
          className
        )}
        {...props}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-full items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {title}
          <ChevronRight
            className={cn("h-3 w-3 transition-transform", isOpen && "rotate-90")}
          />
        </button>
        {action}
      </div>
      <Collapse open={isOpen}>{children}</Collapse>
    </section>
  );
};

export default SidebarSection;
