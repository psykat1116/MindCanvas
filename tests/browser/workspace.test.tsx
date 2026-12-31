import { page as screen, userEvent } from "vitest/browser";
import { beforeEach, describe, expect, it } from "vitest";

import { createBackend, Backend } from "./backend";
import { getPath, goTo, openApp } from "./app";

let backend: Backend;
beforeEach(() => {
  backend = createBackend();
});

const inSidebar = (name: string) =>
  screen.getByRole("complementary").getByRole("link", { name });

describe("home", () => {
  it("creates a filled page from a template", async () => {
    await backend.addPage();
    await openApp(backend);
    await userEvent.click(screen.getByRole("button", { name: "Weekly plan" }));
    await expect.element(screen.getByText("Must do")).toBeVisible();
    expect(backend.calls.map(({ name }) => name)).toEqual(["create"]);
  });

  it("leaves nothing behind when a template fails", async () => {
    await backend.addPage();
    await openApp(backend);
    backend.network.isFailing = true;
    await userEvent.click(screen.getByRole("button", { name: "Weekly plan" }));
    await expect
      .element(screen.getByText("Couldn't create the page"))
      .toBeVisible();
    expect(await backend.getPages()).toHaveLength(1);
  });

  it("imports Markdown files", async () => {
    await backend.addPage();
    await openApp(backend);
    await userEvent.upload(
      screen.getByLabelText("Markdown files to import"),
      new File(["# Tea notes\n\nGreen"], "tea.md", { type: "text/markdown" })
    );
    await expect.poll(getPath).toMatch(/^\/documents\/.+/);
    await expect.element(screen.getByText("Green", { exact: true })).toBeVisible();
  });
});

describe("sidebar", () => {
  it("moves a page to the trash, and Undo spares older trash", async () => {
    const parentDocument = await backend.addPage({ title: "Project" });
    const old = await backend.addPage({
      title: "Old draft",
      parentDocument,
      isArchived: true,
    });
    await openApp(backend);
    await userEvent.hover(inSidebar("Project"));
    await userEvent.click(
      screen.getByRole("complementary").getByRole("button", {
        name: "Options for Project",
      })
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Move to trash" })
    );
    await expect.element(inSidebar("Project")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    await expect.element(inSidebar("Project")).toBeVisible();
    expect((await backend.getPage(old))?.isArchived).toBe(true);
  });

  it("nests a page by dragging it onto another", async () => {
    const parent = await backend.addPage({ title: "Parent" });
    const child = await backend.addPage({ title: "Child" });
    await openApp(backend);
    await userEvent.dragAndDrop(inSidebar("Child"), inSidebar("Parent"));
    await expect
      .poll(async () => (await backend.getPage(child))?.parentDocument)
      .toBe(parent);
  });
});

describe("search", () => {
  it("finds words inside notes and opens the page", async () => {
    const id = await backend.addPage({
      title: "Trip",
      content: "<p>Pack the kettle</p>",
    });
    await backend.addPage({ title: "Other" });
    await openApp(backend);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.fill(
      screen.getByPlaceholder("Search titles and notes"),
      "kettle"
    );
    await expect
      .element(screen.getByRole("option"))
      .toHaveTextContent("TripPack the kettle");
    await userEvent.keyboard("{Enter}");
    await expect.poll(getPath).toBe(`/documents/${id}`);
  });
});

describe("pages that can't be shown", () => {
  it("keeps the sidebar when a page is missing", async () => {
    await backend.addPage({ title: "Still here" });
    await openApp(backend, "/documents/nothing");
    await expect
      .element(screen.getByText("This page isn't on your canvas"))
      .toBeVisible();
    await expect.element(inSidebar("Still here")).toBeVisible();
  });
});

describe("published pages", () => {
  it("can be read, but not edited, without an account", async () => {
    const visitor = createBackend(null);
    const other = await visitor.addPage();
    const id = await visitor.addPage({
      title: "Public",
      isPublished: true,
      content: `<p>Hello <span data-inline-content-type="pageLink" data-page-id="${other}" data-title="Tea"></span></p>`,
    });
    await openApp(visitor, `/preview/${id}`);
    await expect
      .element(screen.getByRole("link", { name: "Tea" }))
      .toHaveAttribute("href", `/preview/${other}`);
    expect(document.querySelector(".bn-editor")).toHaveAttribute(
      "contenteditable",
      "false"
    );
    expect(visitor.calls).toEqual([]);

    // A page that was never published
    goTo(`/preview/${other}`);
    await expect.element(screen.getByText("This page isn't shared")).toBeVisible();
  });
});
