import { describe, expect, it } from "vitest";

import { getText } from "@/lib/pages";
import { markdownToPage, pageToMarkdown } from "@/lib/markdown";

const read = (markdown: string, name = "File name.md") => {
  const { title, content } = markdownToPage(markdown, name);
  return { title, text: getText(content) };
};

describe("markdownToPage", () => {
  it("takes the title from the opening heading, or the file name", () => {
    expect(read("# Trip\n\nPack")).toEqual({ title: "Trip", text: "Pack" });
    expect(read("Pack")).toEqual({ title: "File name", text: "Pack" });
  });

  it("leaves out settings at the top", () => {
    const markdown = "---\ntitle: X\ntags:\n  - a\n---\n# Trip\n\nPack";
    expect(read(markdown)).toEqual({ title: "Trip", text: "Pack" });
  });

  it("keeps text between two dividers", () => {
    expect(read("---\n\nOpening words\n\n---\n\nRest").text).toBe(
      "Opening words Rest"
    );
    expect(read("---\nJust a sentence\n---\nRest").text).toContain(
      "Just a sentence"
    );
  });

  it("reads Windows line endings", () => {
    expect(read("# Trip\r\n\r\nPack")).toEqual({ title: "Trip", text: "Pack" });
  });
});

describe("pageToMarkdown", () => {
  it("survives a round trip", () => {
    const markdown = pageToMarkdown(
      "Trip",
      "<h2>Pack</h2><ul><li><p><strong>Tea</strong></p></li></ul>"
    );
    expect(markdown).toMatch(/^# Trip\n\n## Pack\n\n\* +\*\*Tea\*\*\n$/);
    expect(read(markdown)).toEqual({ title: "Trip", text: "Pack Tea" });
  });

  it("gives links between pages a full address", () => {
    const link = `<p><span data-inline-content-type="pageLink" data-page-id="abc" data-title="Tea"><a href="/documents/abc">Tea</a></span></p>`;
    expect(pageToMarkdown("Trip", link)).toContain(
      `[Tea](${window.location.origin}/documents/abc)`
    );
  });
});
