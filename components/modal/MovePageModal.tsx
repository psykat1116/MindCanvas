"use client";
import { FileText, PanelLeft } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { getAncestors, PageId } from "@/lib/pages";
import { useMovePage } from "@/hooks/useMovePage";
import { usePageActions } from "@/hooks/usePageActions";

const MovePageModal = () => {
  const { pageId, onClose } = useMovePage();
  const { pages = [], canMove, move } = usePageActions();
  const page = pages.find((item) => item._id === pageId);

  if (!pageId || !page) return null;

  const onMove = (parent?: PageId) => {
    move(pageId, parent);
    onClose();
  };

  return (
    <CommandDialog title={`Move ${page.title}`} open onOpenChange={onClose}>
      <CommandInput placeholder={`Move "${page.title}" to...`} />
      <CommandList>
        <CommandEmpty>No pages match that search.</CommandEmpty>
        <CommandGroup heading="Move to">
          {canMove(pageId) && (
            <CommandItem value="top level" onSelect={() => onMove()}>
              <PanelLeft className="mr-2" />
              Top level of the sidebar
            </CommandItem>
          )}
          {pages
            .filter((target) => canMove(pageId, target._id))
            .map((target) => (
              <CommandItem
                key={target._id}
                value={`${target.title} ${target._id}`}
                onSelect={() => onMove(target._id)}
              >
                {target.icon ? (
                  <span className="mr-2 w-5 shrink-0 text-center">
                    {target.icon}
                  </span>
                ) : (
                  <FileText className="mr-2 shrink-0" />
                )}
                <span className="truncate">{target.title}</span>
                <span className="ml-3 max-w-[45%] truncate text-xs text-muted-foreground">
                  {getAncestors(pages, target)
                    .map((ancestor) => ancestor.title)
                    .join(" / ")}
                </span>
              </CommandItem>
            ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default MovePageModal;
