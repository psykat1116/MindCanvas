import { BlockNoteEditor } from "@blocknote/core";

import { editorSchema, getHtml } from "@/lib/editorSchema";

/** Loaded only when needed, since it brings the whole editor with it. */
const createEditor = () => BlockNoteEditor.create({ schema: editorSchema });

export const pageToMarkdown = (title: string, content = "") => {
  const editor = createEditor();
  const body = editor
    .blocksToMarkdownLossy(editor.tryParseHTMLToBlocks(content))
    .replaceAll("\uFFFC", "")
    // Links between pages have to work outside the app too
    .replaceAll("](/documents/", `](${window.location.origin}/documents/`);
  return `# ${title}\n\n${body}`.trimEnd() + "\n";
};

/** Uses the opening heading as the title, or else the file's name. */
export const markdownToPage = (markdown: string, fileName: string) => {
  const text = markdown
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    // Settings that other apps keep at the top of a file. Only "key: value"
    // lines and what belongs to them, since "---" is also a divider
    .replace(/^---\n(?:[\w-]+:(?: .*)?\n(?:(?:[ \t]+|- ).*\n)*)+---(?:\n|$)/, "")
    .trimStart();
  const heading = text.match(/^# +(.+?)(?: +#+)? *(?:\n|$)/);

  const editor = createEditor();
  editor.replaceBlocks(
    editor.document,
    editor.tryParseMarkdownToBlocks(
      heading ? text.slice(heading[0].length) : text
    )
  );
  return {
    title:
      heading?.[1].trim() || fileName.replace(/\.[^.]+$/, "") || "Untitled",
    content: getHtml(editor),
  };
};
