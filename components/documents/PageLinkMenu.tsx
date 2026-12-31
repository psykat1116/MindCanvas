"use client";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { FileText, Plus } from "lucide-react";
import {
  getDefaultReactSlashMenuItems,
  SuggestionMenuController,
  type SuggestionMenuProps,
} from "@blocknote/react";
import { filterSuggestionItems, trackPosition } from "@blocknote/core";
import { SuggestionMenu } from "@blocknote/core/extensions";

import { cn } from "@/lib/utils";
import { NoteEditor } from "@/lib/editorSchema";
import { getAncestors, getEditedAt, Page, PageId } from "@/lib/pages";

const TRIGGER = "@";
const MAX_PAGES = 8;
const MAX_TITLE_LENGTH = 60;

interface MenuItem {
  id: string;
  title: string;
  /** Where the page lives, to tell apart pages with the same title. */
  path?: string;
  icon: React.ReactNode;
  onItemClick: () => void;
}

const Menu = ({ items, selectedIndex, onItemClick }: SuggestionMenuProps<MenuItem>) => {
  const selectedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  if (!items.length) return null;

  return (
    <div
      id="bn-suggestion-menu"
      role="listbox"
      aria-label="Link to a page"
      className="max-h-80 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border bg-popover p-1.5 font-sans text-sm text-popover-foreground shadow-lg"
    >
      {items.map((item, i) => (
        <div
          key={item.id}
          id={`bn-suggestion-menu-item-${i}`}
          ref={i === selectedIndex ? selectedRef : undefined}
          role="option"
          aria-selected={i === selectedIndex}
          // Keeps the cursor in the page, where the link will go
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onItemClick?.(item)}
          className={cn(
            "flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-foreground/5 max-md:py-3",
            i === selectedIndex && "bg-foreground/[0.07]"
          )}
        >
          <span
            aria-hidden="true"
            className="flex w-5 shrink-0 justify-center text-muted-foreground"
          >
            {item.icon}
          </span>
          <span className="min-w-0 flex-1 truncate">{item.title}</span>
          {item.path && (
            <span className="max-w-24 shrink-0 truncate text-xs text-muted-foreground">
              {item.path}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

interface PageLinkMenuProps {
  editor: NoteEditor;
  documentId: PageId;
  pages: Page[];
  /** Makes a page inside this one, without opening it. */
  onCreatePage: (title: string) => Promise<PageId>;
}

/** The "@" menu, plus the "/" menu with a way to find it. */
const PageLinkMenu = ({
  editor,
  documentId,
  pages,
  onCreatePage,
}: PageLinkMenuProps) => {
  const insertLink = (pageId: PageId, title: string) =>
    editor.insertInlineContent(
      [{ type: "pageLink", props: { pageId, title } }, " "],
      { updateSelection: true }
    );

  const isEditorOpen = useRef(false);
  useEffect(() => {
    isEditorOpen.current = true;
    return () => {
      isEditorOpen.current = false;
    };
  }, []);

  /** Links to a new page from where the cursor is now, however long it takes. */
  const createAndLink = async (title: string) => {
    // Follows its place in the text while the writer carries on
    const getPosition = trackPosition(
      editor,
      editor.prosemirrorState.selection.from
    );
    let pageId: PageId;
    try {
      pageId = await onCreatePage(title);
    } catch {
      // Already reported to the user
      return;
    }

    try {
      if (!isEditorOpen.current) throw new Error("The page was closed");
      const position = getPosition();
      const { doc } = editor.prosemirrorState;
      const next = doc.textBetween(
        position,
        Math.min(position + 1, doc.content.size),
        " ",
        " "
      );
      const isInserted = editor._tiptapEditor.commands.insertContentAt(
        position,
        [
          { type: "pageLink", attrs: { pageId, title } },
          ...(/^\s/.test(next) ? [] : [{ type: "text", text: " " }]),
        ],
        { updateSelection: false }
      );
      if (!isInserted) throw new Error("There was no place for the link");
    } catch {
      toast.info(`"${title}" was created, but not linked`, {
        description: "You'll find it inside the page you were writing.",
      });
    }
  };

  const getPageItems = async (query: string): Promise<MenuItem[]> => {
    // "Meet @ 5pm" isn't a link
    if (query.startsWith(" ")) return [];
    const search = query.trim().toLowerCase();

    const matches = pages
      .filter(
        (page) =>
          page._id !== documentId && page.title.toLowerCase().includes(search)
      )
      .sort(
        (a, b) =>
          Number(b.title.toLowerCase().startsWith(search)) -
            Number(a.title.toLowerCase().startsWith(search)) ||
          getEditedAt(b) - getEditedAt(a)
      )
      .slice(0, MAX_PAGES)
      .map((page) => ({
        id: page._id as string,
        title: page.title,
        path: getAncestors(pages, page).at(-1)?.title,
        icon: page.icon ?? <FileText className="h-4 w-4" />,
        onItemClick: () => insertLink(page._id, page.title),
      }));

    const title = query.trim();
    if (
      title &&
      title.length <= MAX_TITLE_LENGTH &&
      !matches.some((item) => item.title.toLowerCase() === search)
    ) {
      matches.push({
        id: "create",
        title: `Create page "${title}"`,
        path: undefined,
        icon: <Plus className="h-4 w-4" />,
        onItemClick: () => void createAndLink(title),
      });
    }
    return matches;
  };

  const getSlashItems = async (query: string) =>
    filterSuggestionItems(
      [
        ...getDefaultReactSlashMenuItems(editor),
        {
          title: "Link to page",
          subtext: `Mention another page. You can also type ${TRIGGER}`,
          aliases: ["page", "mention", "link", "backlink"],
          group: "Pages",
          icon: <FileText size={18} />,
          onItemClick: () =>
            editor
              .getExtension(SuggestionMenu)
              ?.openSuggestionMenu(TRIGGER, { deleteTriggerCharacter: true }),
        },
      ],
      query
    );

  return (
    <>
      <SuggestionMenuController triggerCharacter="/" getItems={getSlashItems} />
      <SuggestionMenuController
        triggerCharacter={TRIGGER}
        getItems={getPageItems}
        suggestionMenuComponent={Menu}
        onItemClick={(item) => item.onItemClick()}
        // Only at the start of a word, so email addresses don't open it
        shouldOpen={({ selection: { $from } }) => {
          const end = $from.parentOffset;
          const before = $from.parent.textBetween(
            Math.max(0, end - 1),
            end,
            undefined,
            " "
          );
          return !before || /[\s([{"'“‘]/.test(before);
        }}
      />
    </>
  );
};

export default PageLinkMenu;
