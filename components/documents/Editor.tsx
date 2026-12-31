"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";

import { Page, PageId } from "@/lib/pages";
import { useFiles } from "@/hooks/useFiles";
import { useAutosave } from "@/hooks/useAutosave";
import PageLinkMenu from "@/components/documents/PageLinkMenu";
import { PageLinksContext } from "@/components/documents/PageLink";
import { editorSchema, getHtml, NoteEditor } from "@/lib/editorSchema";
import TableOfContents, {
  type Heading,
} from "@/components/documents/TableOfContents";

import "@blocknote/mantine/style.css";

const getHeadings = (editor: NoteEditor) => {
  const headings: Heading[] = [];
  editor.forEachBlock((block) => {
    if (block.type === "heading") {
      const text = block.content
        .map((item) => {
          if (item.type === "pageLink") return item.props.title;
          if (item.type === "link") {
            return item.content.map((part) => part.text).join("");
          }
          return item.text;
        })
        .join("")
        .trim();
      if (text) headings.push({ id: block.id, level: block.props.level, text });
    }
    return true;
  });
  return headings;
};

interface EditorProps {
  initialContent?: string;
  documentId: PageId;
  /** Leave out to show the page without letting anyone edit it. */
  onSave?: (content: string) => Promise<unknown>;
  /** The pages that can be linked to. */
  pages?: Page[];
  onCreatePage?: (title: string) => Promise<PageId>;
}

const NO_PAGES: Page[] = [];

const Editor = ({
  initialContent,
  documentId,
  onSave,
  pages,
  onCreatePage,
}: EditorProps) => {
  const isEditable = !!onSave;
  const { resolvedTheme } = useTheme();
  const { upload } = useFiles();

  // Create BlockNote Editor
  const editor: NoteEditor = useCreateBlockNote({
    schema: editorSchema,
    uploadFile: (file: File) => upload(file),
  });

  const scheduleSave = useAutosave(async () => onSave?.(getHtml(editor)));

  const [headings, setHeadings] = useState<Heading[]>([]);

  // Keep the same array unless a heading changed, so typing doesn't re-render
  const updateHeadings = useCallback(() => {
    const next = getHeadings(editor);
    setHeadings((prev) =>
      JSON.stringify(prev) === JSON.stringify(next) ? prev : next
    );
  }, [editor]);

  // Filling the editor also fires onChange, which must not count as an edit
  const isLoaded = useRef(false);

  useEffect(() => {
    const loadInitialData = async () => {
      if (initialContent) {
        const data = await editor.tryParseHTMLToBlocks(initialContent);
        editor.replaceBlocks(editor.document, data);
      }
      isLoaded.current = true;
      updateHeadings();
    };
    loadInitialData();
  }, [editor, updateHeadings]);

  // Handle Note Data Change Event
  const handleChange = () => {
    if (!isLoaded.current || !isEditable) return;
    updateHeadings();
    scheduleSave();
  };

  const pageLinks = useMemo(
    () => ({ pages, isPublic: !isEditable }),
    [pages, isEditable]
  );

  return (
    <PageLinksContext.Provider value={pageLinks}>
      <BlockNoteView
        editor={editor}
        editable={isEditable}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        onChange={handleChange}
        slashMenu={!onCreatePage}
      >
        {onCreatePage && (
          <PageLinkMenu
            editor={editor}
            documentId={documentId}
            pages={pages ?? NO_PAGES}
            onCreatePage={onCreatePage}
          />
        )}
      </BlockNoteView>
      <TableOfContents headings={headings} />
    </PageLinksContext.Provider>
  );
};

export default Editor;
