import { page as screen, userEvent } from "vitest/browser";
import { beforeEach, describe, expect, it } from "vitest";

import { Page } from "@/lib/pages";
import { createBackend, Backend } from "./backend";
import { clickAfter, editor, goTo, openApp, wait } from "./app";

const HEADINGS = ["One", "Two", "Three"]
  .map((heading) => `<h2>${heading}</h2><p>Text</p>`)
  .join("");

let backend: Backend;
beforeEach(() => {
  backend = createBackend();
});

const openNote = async (page: Partial<Page> = {}) => {
  const id = await backend.addPage({
    title: "Trip",
    content: `<p>First line</p>${HEADINGS}`,
    ...page,
  });
  await openApp(backend, `/documents/${id}`);
  await expect.element(screen.getByText("First line")).toBeVisible();
  return id;
};

const status = (text: string) =>
  expect.element(screen.getByRole("status").filter({ hasText: text }));

describe("saving", () => {
  it("doesn't save a page just for being opened", async () => {
    await openNote();
    await wait(1200);
    expect(backend.calls).toEqual([]);
  });

  it("saves once after typing", async () => {
    const id = await openNote();
    await clickAfter("First line");
    await userEvent.keyboard(" is longer now");
    await status("Saving…").toBeVisible();
    await status("Saved").toBeVisible();
    expect(backend.saves()).toHaveLength(1);
    expect((await backend.getPage(id))?.content).toContain(
      "First line is longer now"
    );
  });

  it("saves the right page when leaving straight after typing", async () => {
    const other = await backend.addPage({ title: "Other" });
    const id = await openNote();
    await clickAfter("First line");
    await userEvent.keyboard("!");
    goTo(`/documents/${other}`);
    // Sooner than the usual pause, as the tab may be about to close
    await expect
      .poll(() => backend.saves().length, { timeout: 400, interval: 20 })
      .toBe(1);
    expect((await backend.getPage(id))?.content).toContain("First line!");
    expect((await backend.getPage(other))?.content).toBeUndefined();
  });

  it("says when saving fails, and tries again", async () => {
    const id = await openNote();
    backend.network.isFailing = true;
    await clickAfter("First line");
    await userEvent.keyboard("!");
    await status("Not saved").toBeVisible();

    backend.network.isFailing = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    await status("Saved").toBeVisible();
    expect((await backend.getPage(id))?.content).toContain("First line!");
  });

  it("won't duplicate a page whose latest edits can't be saved", async () => {
    await openNote();
    backend.network.isFailing = true;
    await clickAfter("First line");
    await userEvent.keyboard("!");
    await userEvent.click(screen.getByRole("button", { name: "Page options" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    await expect
      .element(screen.getByText("Couldn't duplicate the page"))
      .toBeVisible();
    expect(backend.calls.some(({ name }) => name === "duplicate")).toBe(false);
  });
});

describe("links between pages", () => {
  it("adds one from the @ menu, and lists it on the other page", async () => {
    const tea = await backend.addPage({ title: "Tea" });
    await openNote();
    await clickAfter("First line");
    await userEvent.keyboard(" @tea");
    await expect
      .element(screen.getByRole("option", { name: "Tea", exact: true }))
      .toBeVisible();
    await userEvent.keyboard("{Enter}");
    await status("Saved").toBeVisible();
    expect(backend.saves().at(-1)!.args.content).toContain(
      `data-page-id="${tea}"`
    );

    goTo(`/documents/${tea}`);
    await expect
      .element(screen.getByRole("heading", { name: "Linked from" }))
      .toBeVisible();
  });

  it("puts a new page's link where it was typed, however slow it is", async () => {
    await openNote();
    backend.network.delay = 800;
    await clickAfter("First line");
    await userEvent.keyboard(" @Budget");
    await expect
      .element(screen.getByRole("option", { name: 'Create page "Budget"' }))
      .toBeVisible();
    await userEvent.keyboard("{Enter}for next year");
    await expect.element(screen.getByRole("link", { name: "Budget" }).last()).toBeVisible();
    await expect
      .poll(() => editor().innerText)
      .toMatch(/First line\s+Budget for next year/);
  });

  it("doesn't open the menu inside an email address", async () => {
    await openNote();
    await clickAfter("First line");
    await userEvent.keyboard(" me@example");
    await wait(300);
    expect(screen.getByRole("option").elements()).toHaveLength(0);
  });

  it("can't create pages inside one that's in the trash", async () => {
    await openNote({ isArchived: true });
    await clickAfter("First line");
    await userEvent.keyboard(" @Budget");
    await wait(300);
    expect(screen.getByRole("option").elements()).toHaveLength(0);
  });
});

describe("while writing", () => {
  it("keeps the cursor when the mouse passes over the outline", async () => {
    await openNote();
    await clickAfter("First line");
    await userEvent.hover(
      screen.getByRole("navigation", { name: "Table of contents" })
    );
    await expect.element(screen.getByRole("button", { name: "Two" })).toBeVisible();
    await userEvent.keyboard(" goes on");
    expect(editor().innerText).toContain("First line goes on");
  });

  it("ignores a sidebar page dropped on the note", async () => {
    await backend.addPage({ title: "Dragged" });
    await openNote();
    await userEvent.dragAndDrop(
      screen.getByRole("link", { name: "Dragged" }),
      screen.getByText("First line")
    );
    await wait(1000);
    expect(editor().innerText).not.toContain("Dragged");
    expect(backend.saves()).toEqual([]);
  });
});
