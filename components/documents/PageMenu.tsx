"use client";
import { useRef } from "react";
import { useParams } from "next/navigation";
import {
  Copy,
  CornerUpRight,
  FileUp,
  Link2,
  PenLine,
  Printer,
  Star,
  StarOff,
  Trash,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { printPage } from "@/lib/files";
import { useMovePage } from "@/hooks/useMovePage";
import { usePageActions } from "@/hooks/usePageActions";
import { formatEdited, getEditedAt, Page } from "@/lib/pages";

interface PageMenuProps {
  page: Page;
  children: React.ReactNode;
  align?: "start" | "end";
  /** Shows "Rename" when the caller can edit the title in place. */
  onRename?: () => void;
}

const PageMenu = ({ page, children, align = "end", onRename }: PageMenuProps) => {
  const actions = usePageActions();
  const { onOpen: onOpenMove } = useMovePage();
  const isOpenPage = useParams().documentId === page._id;
  // Runs once the menu has closed, so it can hand focus to what opens next
  const afterClose = useRef<(() => void) | undefined>(undefined);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56 [&_[role=menuitem]]:cursor-pointer [&_svg]:mr-2.5 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-muted-foreground"
        align={align}
        onCloseAutoFocus={(e) => {
          if (!afterClose.current) return;
          e.preventDefault();
          afterClose.current();
          afterClose.current = undefined;
        }}
      >
        <DropdownMenuItem onSelect={() => actions.toggleFavorite(page)}>
          {page.isFavorite ? <StarOff /> : <Star />}
          {page.isFavorite ? "Remove from favorites" : "Add to favorites"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {onRename && (
          <DropdownMenuItem onSelect={() => (afterClose.current = onRename)}>
            <PenLine />
            Rename
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => actions.duplicate(page)}>
          <Copy />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.copyLink(page)}>
          <Link2 />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => (afterClose.current = () => onOpenMove(page._id))}
        >
          <CornerUpRight />
          Move to...
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => actions.exportMarkdown(page)}>
          <FileUp />
          Export as Markdown
        </DropdownMenuItem>
        {isOpenPage && (
          <DropdownMenuItem
            onSelect={() => (afterClose.current = () => printPage(page.title))}
          >
            <Printer />
            Print or save as PDF
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => actions.trash(page)}>
          <Trash />
          Move to trash
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          Edited {formatEdited(getEditedAt(page))}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default PageMenu;
