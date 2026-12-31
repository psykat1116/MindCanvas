import { describe, expect, it } from "vitest";

import {
  formatEdited,
  getAncestors,
  getBacklinks,
  getText,
  isWithin,
  PageId,
} from "@/lib/pages";
import { toFileName } from "@/lib/files";
import { makePage } from "./makePage";

const top = makePage("top");
const middle = makePage("middle", { parentDocument: top._id });
const bottom = makePage("bottom", { parentDocument: middle._id });
const pages = [bottom, top, middle];

describe("page tree", () => {
  it("lists ancestors from the outside in", () => {
    expect(getAncestors(pages, bottom)).toEqual([top, middle]);
    expect(isWithin(pages, bottom, top._id)).toBe(true);
    expect(isWithin(pages, top, bottom._id)).toBe(false);
  });

  it("stops at a missing parent, and at a loop", () => {
    const orphan = makePage("orphan", { parentDocument: "gone" as PageId });
    expect(getAncestors([orphan], orphan)).toEqual([]);

    const a = makePage("a", { parentDocument: "b" as PageId });
    const b = makePage("b", { parentDocument: "a" as PageId });
    expect(getAncestors([a, b], a).length).toBeLessThanOrEqual(2);
  });
});

describe("getText", () => {
  it("keeps blocks apart and decodes entities", () => {
    expect(getText("<h2>Plan</h2><p>Tea &amp; cake</p>")).toBe("Plan Tea & cake");
    expect(getText()).toBe("");
  });
});

describe("getBacklinks", () => {
  it("finds other pages that link here", () => {
    const link = `<span data-page-id="top"></span>`;
    const linking = makePage("linking", { content: link });
    const itself = makePage("top", { content: link });
    const similar = makePage("similar", {
      content: `<span data-page-id="top2"></span>`,
    });
    expect(getBacklinks([linking, itself, similar], top._id)).toEqual([linking]);
  });
});

describe("formatEdited", () => {
  it("goes from moments to dates", () => {
    const ago = (ms: number) => formatEdited(Date.now() - ms);
    expect(ago(5_000)).toBe("just now");
    expect(ago(3 * 60_000)).toContain("3");
    expect(ago(30 * 86_400_000)).toMatch(/\d{4}/);
  });
});

describe("toFileName", () => {
  it("removes what file systems reject", () => {
    expect(toFileName("Q3: plans/ideas?")).toBe("Q3- plans-ideas-");
    expect(toFileName("..")).toBe("Untitled");
  });
});
