/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import schema from "./schema";
import { api } from "./_generated/api";
import { Doc, Id } from "./_generated/dataModel";

const modules = import.meta.glob([
  "./**/*.{ts,js}",
  "!./**/*.{test,d}.ts",
]);

const setup = () => {
  const t = convexTest(schema, modules);
  const add = (page: Partial<Doc<"documents">> = {}) =>
    t.run((ctx) =>
      ctx.db.insert("documents", {
        title: "Page",
        userId: "ada",
        isArchived: false,
        isPublished: false,
        ...page,
      })
    );
  const get = (id: Id<"documents">) => t.run((ctx) => ctx.db.get(id));
  const isArchived = async (id: Id<"documents">) => (await get(id))?.isArchived;
  return {
    t,
    add,
    get,
    isArchived,
    ada: t.withIdentity({ subject: "ada" }),
    bob: t.withIdentity({ subject: "bob" }),
  };
};

describe("privacy", () => {
  it("shows private pages to their owner only", async () => {
    const { t, add, ada, bob } = setup();
    const id = await add();
    expect(await ada.query(api.document.getById, { id })).not.toBeNull();
    expect(await bob.query(api.document.getById, { id })).toBeNull();
    expect(await t.query(api.document.getById, { id })).toBeNull();
  });

  it("shows published pages to everyone, until they're in the trash", async () => {
    const { t, add } = setup();
    const live = await add({ isPublished: true });
    const trashed = await add({ isPublished: true, isArchived: true });
    expect(await t.query(api.document.getById, { id: live })).not.toBeNull();
    expect(await t.query(api.document.getById, { id: trashed })).toBeNull();
  });

  it("answers null for pages that are gone and ids that make no sense", async () => {
    const { t, add, ada } = setup();
    const id = await add();
    await t.run((ctx) => ctx.db.delete(id));
    expect(await ada.query(api.document.getById, { id })).toBeNull();
    expect(await ada.query(api.document.getById, { id: "typo!" })).toBeNull();
  });

  it("lists only your own pages", async () => {
    const { add, ada } = setup();
    await add({ title: "Mine" });
    await add({ title: "Theirs", userId: "bob" });
    const pages = await ada.query(api.document.getSearch);
    expect(pages.map((page) => page.title)).toEqual(["Mine"]);
  });

  it("lets nobody else change a page", async () => {
    const { t, add, get, bob } = setup();
    const id = await add({ title: "Original" });
    for (const person of [bob, t]) {
      const attempts = [
        person.mutation(api.document.update, { id, title: "Changed" }),
        person.mutation(api.document.archive, { id }),
        person.mutation(api.document.restore, { id }),
        person.mutation(api.document.remove, { id }),
        person.mutation(api.document.move, { id }),
        person.mutation(api.document.duplicate, { id }),
        person.mutation(api.document.removeIcon, { id }),
        person.mutation(api.document.removeCoverImage, { id }),
      ];
      for (const attempt of attempts) await expect(attempt).rejects.toThrow();
    }
    expect(await get(id)).toMatchObject({ title: "Original", isArchived: false });
  });
});

describe("create", () => {
  it("fills the page in one step", async () => {
    const { ada, get } = setup();
    const id = await ada.mutation(api.document.create, {
      title: "Plan",
      icon: "🗓️",
      content: "<p>Hi</p>",
    });
    expect(await get(id)).toMatchObject({
      title: "Plan",
      icon: "🗓️",
      content: "<p>Hi</p>",
      userId: "ada",
      isPublished: false,
    });
  });

  it("refuses a parent that's in the trash or someone else's", async () => {
    const { add, ada } = setup();
    const trashed = await add({ isArchived: true });
    const theirs = await add({ userId: "bob" });
    for (const parentDocument of [trashed, theirs]) {
      await expect(
        ada.mutation(api.document.create, { title: "New", parentDocument })
      ).rejects.toThrow();
    }
  });
});

describe("trash", () => {
  it("takes nested pages along, and brings them back", async () => {
    const { add, ada, isArchived } = setup();
    const top = await add();
    const child = await add({ parentDocument: top });
    const grandchild = await add({ parentDocument: child });

    await ada.mutation(api.document.archive, { id: top });
    expect(await isArchived(grandchild)).toBe(true);
    await ada.mutation(api.document.restore, { id: top });
    expect(await isArchived(grandchild)).toBe(false);
  });

  it("undoes only what one move to the trash did", async () => {
    const { add, ada, isArchived } = setup();
    const top = await add();
    const child = await add({ parentDocument: top });
    const trashedBefore = await add({ parentDocument: top, isArchived: true });

    const only = await ada.mutation(api.document.archive, { id: top });
    expect(only).toHaveLength(2);
    await ada.mutation(api.document.restore, { id: top, only });
    expect(await isArchived(top)).toBe(false);
    expect(await isArchived(child)).toBe(false);
    expect(await isArchived(trashedBefore)).toBe(true);
  });

  it("restores a page to the top level if its parent is still in the trash", async () => {
    const { add, ada, get } = setup();
    const parentDocument = await add({ isArchived: true });
    const id = await add({ parentDocument, isArchived: true });
    await ada.mutation(api.document.restore, { id });
    expect((await get(id))?.parentDocument).toBeUndefined();
  });
});

describe("move", () => {
  it("nests a page and takes it out again", async () => {
    const { add, ada, get } = setup();
    const parentDocument = await add();
    const id = await add();
    await ada.mutation(api.document.move, { id, parentDocument });
    expect((await get(id))?.parentDocument).toBe(parentDocument);
    await ada.mutation(api.document.move, { id });
    expect((await get(id))?.parentDocument).toBeUndefined();
  });

  it("never puts a page inside itself, the trash or someone else's page", async () => {
    const { add, ada } = setup();
    const id = await add();
    const child = await add({ parentDocument: id });
    const grandchild = await add({ parentDocument: child });
    const trashed = await add({ isArchived: true });
    const theirs = await add({ userId: "bob" });
    for (const parentDocument of [id, grandchild, trashed, theirs]) {
      await expect(
        ada.mutation(api.document.move, { id, parentDocument })
      ).rejects.toThrow();
    }
  });
});

describe("editing", () => {
  it("counts edits, but not favorites or publishing, as edits", async () => {
    const { add, ada, get } = setup();
    const id = await add();
    await ada.mutation(api.document.update, {
      id,
      isFavorite: true,
      isPublished: true,
    });
    expect((await get(id))?.updatedAt).toBeUndefined();
    await ada.mutation(api.document.update, { id, content: "<p>New</p>" });
    expect((await get(id))?.updatedAt).toBeTypeOf("number");
  });

  it("duplicates privately, without sharing the cover file", async () => {
    const { add, ada, get } = setup();
    const id = await add({
      title: "Trip",
      content: "<p>Pack</p>",
      coverImage: "https://files.test/a.png",
      isPublished: true,
    });
    const copy = await get(await ada.mutation(api.document.duplicate, { id }));
    expect(copy).toMatchObject({
      title: "Trip (copy)",
      content: "<p>Pack</p>",
      isPublished: false,
    });
    expect(copy?.coverImage).toBeUndefined();
  });
});

describe("ownsCover", () => {
  it("needs every page with the cover to be yours", async () => {
    const { t, add, ada, bob } = setup();
    const url = "https://files.test/a.png";
    const owns = (person: typeof ada) =>
      person.query(api.document.ownsCover, { url });

    expect(await owns(ada)).toBe(false);
    await add({ coverImage: url });
    expect(await owns(ada)).toBe(true);
    expect(await owns(bob)).toBe(false);
    expect(await t.query(api.document.ownsCover, { url })).toBe(false);

    // Putting someone's cover on your own page doesn't make it yours
    await add({ coverImage: url, userId: "bob" });
    expect(await owns(bob)).toBe(false);
  });
});
