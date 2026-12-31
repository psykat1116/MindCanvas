import { describe, expect, it } from "vitest";

import { searchPages } from "@/lib/search";
import { makePage } from "./makePage";

const pages = [
  makePage("body", { title: "Trip", content: "<p>Pack the tea kettle</p>" }),
  makePage("title", { title: "Green tea" }),
  makePage("start", { title: "Tea notes" }),
  makePage("other", { title: "C++ (basics)", content: "<p>Pointers</p>" }),
];
const find = (query: string) =>
  searchPages(pages, query).map(({ page }) => page._id);

describe("searchPages", () => {
  it("puts titles before text", () => {
    expect(find("tea")).toEqual(["start", "title", "body"]);
  });

  it("needs every word, in the title or the text", () => {
    expect(find("trip kettle")).toEqual(["body"]);
    expect(find("trip pointers")).toEqual([]);
  });

  it("copes with symbols, and with nothing", () => {
    expect(find("c++ (")).toEqual(["other"]);
    expect(find("   ")).toEqual([]);
  });

  it("shows the words around a match", () => {
    const content = `<p>${"before ".repeat(30)}needle${" after".repeat(60)}</p>`;
    const [{ excerpt }] = searchPages([makePage("long", { content })], "needle");
    expect(excerpt).toMatch(/^….*needle.*…$/);
    expect(excerpt.length).toBeLessThan(130);
  });

  it("notices when a page changes", () => {
    const edit = (content: string) =>
      searchPages([makePage("edited", { content })], "fresh").length;
    expect(edit("<p>stale</p>")).toBe(0);
    expect(edit("<p>fresh</p>")).toBe(1);
  });
});
