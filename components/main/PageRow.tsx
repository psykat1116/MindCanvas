"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { ChevronRight, FileText, MoreHorizontal, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { Page } from "@/lib/pages";
import { useMovePage } from "@/hooks/useMovePage";
import PageMenu from "@/components/documents/PageMenu";
import { usePageActions } from "@/hooks/usePageActions";

interface PageRowProps {
  page: Page;
  level?: number;
  expanded?: boolean;
  /** Leave out for flat lists, such as favorites. */
  onExpand?: () => void;
}

const actionClass =
  "flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground outline-hidden hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-9 max-md:w-9";

const PageRow = ({ page, level = 0, expanded, onExpand }: PageRowProps) => {
  const params = useParams();
  const { draggedId, setDragged } = useMovePage();
  const { create, rename, move, canMove } = usePageActions();
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);

  const active = params.documentId === page._id;
  const canDrop = !!onExpand && !!draggedId && canMove(draggedId, page._id);

  return (
    <div
      draggable={!isRenaming}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        // Not plain text, or dropping it on a note would type the title there
        e.dataTransfer.setData("application/x-mindcanvas-page", page._id);
        setDragged(page._id);
      }}
      onDragEnd={() => setDragged(undefined)}
      onDragOver={(e) => {
        if (!canDrop) return;
        e.preventDefault();
        setIsDropTarget(true);
      }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={(e) => {
        if (!canDrop) return;
        e.preventDefault();
        setIsDropTarget(false);
        move(draggedId, page._id);
        setDragged(undefined);
      }}
      style={{ paddingLeft: `${level * 14 + 4}px` }}
      className={cn(
        "group relative flex min-h-8 items-center rounded-md pr-1 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 max-md:min-h-11",
        active && "bg-foreground/[0.07] font-medium text-foreground",
        isDropTarget && "bg-ink/10 text-foreground ring-1 ring-inset ring-ink",
        draggedId === page._id && "opacity-50"
      )}
    >
      <div className="relative flex shrink-0 items-center">
        {onExpand && (
          <button
            type="button"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${page.title}`}
            aria-expanded={!!expanded}
            onClick={onExpand}
            className={cn(
              actionClass,
              "z-10 md:absolute md:inset-0 md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100"
            )}
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", expanded && "rotate-90")}
            />
          </button>
        )}
        <span
          aria-hidden="true"
          className={cn(
            "flex h-6 w-6 items-center justify-center text-sm leading-none",
            onExpand && "md:group-hover:opacity-0"
          )}
        >
          {page.icon ?? <FileText className="h-4 w-4" />}
        </span>
      </div>

      {isRenaming ? (
        <input
          autoFocus
          aria-label="Page title"
          defaultValue={page.title}
          onFocus={(e) => e.target.select()}
          onBlur={(e) => {
            rename(page, e.target.value);
            setIsRenaming(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.value = page.title;
            if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
          }}
          className="ml-1 h-6 min-w-0 flex-1 rounded-sm bg-background px-1 text-foreground outline-hidden ring-2 ring-ring"
        />
      ) : (
        <>
          <Link
            href={`/documents/${page._id}`}
            draggable={false}
            title={page.title}
            aria-current={active ? "page" : undefined}
            className="min-w-0 flex-1 truncate rounded-sm py-1.5 pl-1.5 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {page.title}
          </Link>
          {/* Taken out of the flow until needed, so titles get the full width */}
          <div className="flex shrink-0 items-center md:w-0 md:overflow-hidden md:opacity-0 md:group-focus-within:w-auto md:group-focus-within:opacity-100 md:group-hover:w-auto md:group-hover:opacity-100 md:has-data-[state=open]:w-auto md:has-data-[state=open]:opacity-100">
            <PageMenu
              page={page}
              align="start"
              onRename={() => setIsRenaming(true)}
            >
              <button
                type="button"
                aria-label={`Options for ${page.title}`}
                className={actionClass}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </PageMenu>
            <button
              type="button"
              aria-label={`Add a page inside ${page.title}`}
              title="Add a page inside"
              onClick={() => create({ parent: page._id })}
              className={actionClass}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default PageRow;
