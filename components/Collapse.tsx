"use client";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface CollapseProps {
  open: boolean;
  children: React.ReactNode;
}

/** Slides its content open and shut. Closed content is taken off the page. */
const Collapse = ({ open, children }: CollapseProps) => {
  const [isRendered, setIsRendered] = useState(open);
  // Content that was open to begin with shouldn't slide in on page load
  const [canSlideIn, setCanSlideIn] = useState(false);

  if (open && !isRendered) {
    setIsRendered(true);
    setCanSlideIn(true);
  }
  if (!isRendered) return null;

  return (
    <div
      inert={!open}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !open) setIsRendered(false);
      }}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-250",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        canSlideIn && "starting:grid-rows-[0fr] starting:opacity-0"
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
};

export default Collapse;
