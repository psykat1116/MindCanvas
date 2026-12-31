import { BlockNoteSchema, defaultInlineContentSpecs } from "@blocknote/core";

import { pageLinkSpec } from "@/components/documents/PageLink";

/** What a page can contain. */
export const editorSchema = BlockNoteSchema.create({
  inlineContentSpecs: { ...defaultInlineContentSpecs, pageLink: pageLinkSpec },
});

export type NoteEditor = typeof editorSchema.BlockNoteEditor;

/** The editor's content as the HTML that gets stored. */
export const getHtml = (editor: NoteEditor) =>
  // An empty line under the cursor exports as an invisible placeholder
  editor.blocksToHTMLLossy(editor.document).replaceAll("\uFFFC", "");
