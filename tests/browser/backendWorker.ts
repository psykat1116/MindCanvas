import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";

import { Page } from "@/lib/pages";
import schema from "@/convex/schema";
import { Id } from "@/convex/_generated/dataModel";

/**
 * Runs the app's own database functions in memory. It's a worker because
 * convex-test takes over timers and dates while a function runs, which the
 * app must not notice.
 */
export type Request =
  | { kind: "query" | "mutation"; name: string; args: Record<string, unknown> }
  | { kind: "add"; page: Partial<Page> }
  | { kind: "get"; id: Id<"documents"> }
  | { kind: "list" };

export type Call = { callId: number; userId: string | null; request: Request };
export type Reply = { callId: number; value?: unknown; error?: string };

const db = convexTest(
  schema,
  import.meta.glob(["/convex/**/*.{ts,js}", "!/convex/**/*.{test,d}.ts"])
);

const answer = (userId: string | null, request: Request): Promise<unknown> => {
  const session = userId ? db.withIdentity({ subject: userId }) : db;
  switch (request.kind) {
    case "query":
      return session.query(
        makeFunctionReference<"query">(request.name),
        request.args
      );
    case "mutation":
      return session.mutation(
        makeFunctionReference<"mutation">(request.name),
        request.args
      );
    case "add":
      return db.run((ctx) =>
        ctx.db.insert("documents", {
          title: "Untitled",
          userId: "ada",
          isArchived: false,
          isPublished: false,
          ...request.page,
        })
      );
    case "get":
      return db.run((ctx) => ctx.db.get(request.id));
    case "list":
      return db.run((ctx) => ctx.db.query("documents").collect());
  }
};

// One at a time, as the stand-in for AsyncLocalStorage needs
let queue: Promise<unknown> = Promise.resolve();

self.addEventListener("message", ({ data }: MessageEvent<Call>) => {
  const { callId, userId, request } = data;
  queue = queue
    .then(() => answer(userId, request))
    .then(
      (value): Reply => ({ callId, value }),
      (error): Reply => ({ callId, error: String(error?.message ?? error) })
    )
    .then((reply) => self.postMessage(reply));
});
