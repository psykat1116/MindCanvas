"use client";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion";

export interface Heading {
  id: string;
  level: number;
  text: string;
}

/** Shorter pages are easy enough to scan without an outline. */
const MIN_HEADINGS = 3;
/** How far down the screen a heading counts as the one being read. */
const READING_LINE = 140;

const getElement = (id: string) =>
  document.querySelector(`.bn-editor [data-id="${CSS.escape(id)}"]`);

const TableOfContents = ({ headings }: { headings: Heading[] }) => {
  const navRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Only when asked for: passing the mouse over must not interrupt typing
  const [takesFocus, setTakesFocus] = useState(false);
  const [activeId, setActiveId] = useState<string>();
  // Headings near the end can't reach the top, so a chosen one stays active
  // until the reader scrolls for themselves
  const isPinned = useRef(false);

  const isShown = headings.length >= MIN_HEADINGS;

  useEffect(() => {
    if (!isShown) return;
    let frame = 0;

    const update = () => {
      if (isPinned.current) return;
      const passed = headings.filter(({ id }) => {
        const element = getElement(id);
        return element && element.getBoundingClientRect().top <= READING_LINE;
      });
      setActiveId((passed.at(-1) ?? headings[0]).id);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const unpin = () => {
      isPinned.current = false;
    };

    onScroll();
    // Capturing catches whichever element scrolls: the workspace or the window
    document.addEventListener("scroll", onScroll, true);
    document.addEventListener("wheel", unpin, { passive: true });
    document.addEventListener("touchmove", unpin, { passive: true });
    document.addEventListener("keydown", unpin);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("wheel", unpin);
      document.removeEventListener("touchmove", unpin);
      document.removeEventListener("keydown", unpin);
    };
  }, [headings, isShown]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  if (!isShown) return null;

  const topLevel = Math.min(...headings.map(({ level }) => level));
  const getDepth = (level: number) => Math.min(level - topLevel, 3);

  const onSelect = (id: string) => {
    isPinned.current = true;
    setActiveId(id);
    getElement(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      ref={navRef}
      aria-label="Table of contents"
      className="fixed print:hidden right-1 top-1/2 z-40 -translate-y-1/2 md:right-3"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setTakesFocus(false);
        setIsOpen(true);
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && setIsOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setIsOpen(false);
      }}
    >
      {isOpen ? (
        <ul className="max-h-[70dvh] w-64 max-w-[calc(100vw-2rem)] animate-in overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1.5 shadow-lg fade-in-0 slide-in-from-right-2">
          {headings.map(({ id, level, text }) => (
            <li key={id}>
              <button
                type="button"
                autoFocus={takesFocus && id === activeId}
                aria-current={id === activeId ? "location" : undefined}
                onClick={() => onSelect(id)}
                style={{ paddingLeft: `${getDepth(level) * 14 + 10}px` }}
                className={cn(
                  "w-full truncate rounded-md py-1.5 pr-2.5 text-left text-sm text-muted-foreground outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring max-md:py-3",
                  id === activeId && "font-medium text-ink hover:text-ink"
                )}
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <button
          type="button"
          aria-label="Show table of contents"
          aria-expanded={false}
          onClick={() => {
            setTakesFocus(true);
            setIsOpen(true);
          }}
          className="flex max-h-[60dvh] min-h-11 w-10 flex-col items-end justify-center gap-2.5 overflow-hidden rounded-md px-2 py-3 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          {headings.map(({ id, level }) => (
            <span
              key={id}
              style={{ width: `${20 - getDepth(level) * 5}px` }}
              className={cn(
                "h-0.5 shrink-0 rounded-full bg-foreground/20 transition-colors",
                id === activeId && "bg-ink"
              )}
            />
          ))}
        </button>
      )}
    </nav>
  );
};

export default TableOfContents;
