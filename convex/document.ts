import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

export const getSidebar = query({
  args: {
    parentDocument: v.optional(v.id("documents")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user_parent", (q) =>
        q.eq("userId", userId).eq("parentDocument", args.parentDocument)
      )
      .filter((q) => q.eq(q.field("isArchived"), false))
      .order("desc")
      .collect();

    return documents;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    parentDocument: v.optional(v.id("documents")),
    icon: v.optional(v.string()),
    content: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    if (args.parentDocument) {
      const parent = await ctx.db.get(args.parentDocument);
      if (!parent) throw new Error("Document not found");
      if (parent.userId !== userId) throw new Error("Unauthorized");
      if (parent.isArchived) throw new Error("Cannot create in the trash");
    }

    const document = await ctx.db.insert("documents", {
      ...args,
      userId,
      isArchived: false,
      isPublished: false,
    });

    return document;
  },
});

/** Returns the pages it moved, leaving out any already in the trash. */
export const archive = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const archived: Id<"documents">[] = [];
    const archiveOne = async (document: Doc<"documents">) => {
      if (document.isArchived) return;
      await ctx.db.patch(document._id, { isArchived: true });
      archived.push(document._id);
    };

    await archiveOne(existingDocument);

    const recusriveArchive = async (documentId: Id<"documents">) => {
      const children = await ctx.db
        .query("documents")
        .withIndex("by_user_parent", (q) =>
          q.eq("userId", userId).eq("parentDocument", documentId)
        )
        .collect();

      for (const child of children) {
        await archiveOne(child);
        await recusriveArchive(child._id);
      }
    };

    await recusriveArchive(args.id);
    return archived;
  },
});

export const getTrash = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }
    const userId = identity.subject;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isArchived"), true))
      .order("desc")
      .collect();

    return documents;
  },
});

export const restore = mutation({
  args: {
    id: v.id("documents"),
    // To undo one move to the trash: the nested pages it took along. Leave out
    // to restore everything inside.
    only: v.optional(v.array(v.id("documents"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;
    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) throw new Error("Document not found");
    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const recusriveRestore = async (documentId: Id<"documents">) => {
      const children = await ctx.db
        .query("documents")
        .withIndex("by_user_parent", (q) =>
          q.eq("userId", userId).eq("parentDocument", documentId)
        )
        .collect();

      for (const child of children) {
        if (args.only && !args.only.includes(child._id)) continue;
        await ctx.db.patch(child._id, { isArchived: false });
        await recusriveRestore(child._id);
      }
    };

    const options: Partial<Doc<"documents">> = { isArchived: false };

    if (existingDocument.parentDocument) {
      const parentDocument = await ctx.db.get(existingDocument.parentDocument);
      if (parentDocument?.isArchived) {
        options.parentDocument = undefined;
      }
    }

    const document = await ctx.db.patch(args.id, options);
    await recusriveRestore(args.id);

    return document;
  },
});

export const remove = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");
    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.delete(args.id);

    return document;
  },
});

export const getSearch = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isArchived"), false))
      .order("desc")
      .collect();

    return documents;
  },
});

/** Null when the page doesn't exist or isn't this person's to see. */
export const getById = query({
  // A string, because the id comes from the URL and could be anything
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("documents", args.id);
    const document = id && (await ctx.db.get(id));
    if (!document) return null;

    if (document.isPublished && !document.isArchived) {
      return document;
    }

    const identity = await ctx.auth.getUserIdentity();
    return document.userId === identity?.subject ? document : null;
  },
});

export const update = mutation({
  args: {
    id: v.id("documents"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPublished: v.optional(v.boolean()),
    isFavorite: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identify = await ctx.auth.getUserIdentity();
    if (!identify) throw new Error("Not Authenticated");

    const userId = identify.subject;
    const { id, ...rest } = args;

    const existingDocument = await ctx.db.get(id);
    if (!existingDocument) throw new Error("Document not found");

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Publishing or favoriting a page isn't an edit to it.
    const isEdit =
      rest.title !== undefined ||
      rest.content !== undefined ||
      rest.icon !== undefined ||
      rest.coverImage !== undefined;

    const document = await ctx.db.patch(id, {
      ...rest,
      ...(isEdit && { updatedAt: Date.now() }),
    });

    return document;
  },
});

export const removeIcon = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identify = await ctx.auth.getUserIdentity();
    if (!identify) throw new Error("Not Authenticated");

    const userId = identify.subject;

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.patch(args.id, { icon: undefined });

    return document;
  },
});

export const removeCoverImage = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identify = await ctx.auth.getUserIdentity();
    if (!identify) throw new Error("Not Authenticated");

    const userId = identify.subject;

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.patch(args.id, { coverImage: undefined });

    return document;
  },
});

export const move = mutation({
  args: {
    id: v.id("documents"),
    // Leave out to move the page to the top level
    parentDocument: v.optional(v.id("documents")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");
    if (existingDocument.userId !== userId) throw new Error("Unauthorized");

    // Walk up from the new parent, so a page can't end up inside itself
    let ancestorId = args.parentDocument;
    while (ancestorId) {
      if (ancestorId === args.id) {
        throw new Error("Cannot move a page inside itself");
      }
      const ancestor: Doc<"documents"> | null = await ctx.db.get(ancestorId);
      if (!ancestor) throw new Error("Document not found");
      if (ancestor.userId !== userId) throw new Error("Unauthorized");
      if (ancestor.isArchived) throw new Error("Cannot move into the trash");
      ancestorId = ancestor.parentDocument;
    }

    await ctx.db.patch(args.id, { parentDocument: args.parentDocument });
  },
});

export const duplicate = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not Authenticated");

    const existingDocument = await ctx.db.get(args.id);
    if (!existingDocument) throw new Error("Document not found");
    if (existingDocument.userId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    // The cover is left out: both pages would share one stored file, and
    // removing it from either page would break the other.
    return await ctx.db.insert("documents", {
      title: `${existingDocument.title} (copy)`,
      content: existingDocument.content,
      icon: existingDocument.icon,
      parentDocument: existingDocument.parentDocument,
      userId: identity.subject,
      isArchived: false,
      isPublished: false,
      updatedAt: Date.now(),
    });
  },
});

/** Whether every page with this cover belongs to the person asking. */
export const ownsCover = query({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return false;

    // All of them, or putting someone else's cover on a page would claim it
    const documents = await ctx.db
      .query("documents")
      .withIndex("by_cover", (q) => q.eq("coverImage", args.url))
      .collect();
    return (
      documents.length > 0 &&
      documents.every((document) => document.userId === identity.subject)
    );
  },
});
