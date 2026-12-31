import type { ConvexReactClient } from "convex/react";
import { FunctionReference, getFunctionName } from "convex/server";

import { Page } from "@/lib/pages";
import { Id } from "@/convex/_generated/dataModel";
import type { Call, Reply, Request } from "./backendWorker";

type AnyQuery = FunctionReference<"query">;
type AnyMutation = FunctionReference<"mutation">;

let worker: Worker | undefined;

/** Starts an empty database, and gives a way to ask it things. */
const startWorker = (userId: string | null) => {
  worker?.terminate();
  const current = new Worker(new URL("./backendWorker.ts", import.meta.url), {
    type: "module",
  });
  worker = current;

  const waiting = new Map<number, (reply: Reply) => void>();
  current.addEventListener("message", ({ data }: MessageEvent<Reply>) => {
    waiting.get(data.callId)?.(data);
    waiting.delete(data.callId);
  });
  current.addEventListener("error", ({ message }) => {
    waiting.forEach((reply, callId) => reply({ callId, error: message }));
  });

  let lastId = 0;
  return <T>(request: Request) =>
    new Promise<T>((resolve, reject) => {
      const callId = ++lastId;
      waiting.set(callId, ({ value, error }) => {
        if (error === undefined) resolve(value as T);
        else reject(new Error(error));
      });
      current.postMessage({ callId, userId, request } satisfies Call);
    });
};

/** The app's own database functions, kept in memory and in the browser. */
export const createBackend = (userId: string | null = "ada") => {
  const ask = startWorker(userId);

  /** Change these during a test to see how the app copes. */
  const network = { delay: 0, isFailing: false };
  const calls: { name: string; args: Record<string, unknown> }[] = [];

  type Watched = {
    load: () => Promise<unknown>;
    result?: { value?: unknown; error?: unknown };
    listeners: Set<() => void>;
  };
  const watched = new Map<string, Watched>();

  const refresh = async (item: Watched) => {
    try {
      item.result = { value: await item.load() };
    } catch (error) {
      item.result = { error };
    }
    item.listeners.forEach((listener) => listener());
  };

  const client = {
    query: (query: AnyQuery, args: Record<string, unknown> = {}) =>
      ask({ kind: "query", name: getFunctionName(query), args }),
    watchQuery: (query: AnyQuery, args: Record<string, unknown> = {}) => {
      const key = getFunctionName(query) + JSON.stringify(args);
      let item = watched.get(key);
      if (!item) {
        item = {
          load: () =>
            ask({ kind: "query", name: getFunctionName(query), args }),
          listeners: new Set(),
        };
        watched.set(key, item);
        void refresh(item);
      }
      const { listeners } = item;
      const current = item;
      return {
        journal: () => undefined,
        localQueryResult: () => {
          if (current.result?.error) throw current.result.error;
          return current.result?.value;
        },
        onUpdate: (listener: () => void) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    },
    mutation: async (mutation: AnyMutation, args: Record<string, unknown>) => {
      const name = getFunctionName(mutation);
      calls.push({ name: name.split(":")[1], args });
      if (network.delay) {
        await new Promise((resolve) => setTimeout(resolve, network.delay));
      }
      if (network.isFailing) throw new Error("The network is down");
      const result = await ask({ kind: "mutation", name, args });
      await Promise.all([...watched.values()].map(refresh));
      return result;
    },
  };

  return {
    client: client as unknown as ConvexReactClient,
    network,
    calls,
    /** Edits sent to a page's text so far. */
    saves: () =>
      calls.filter(
        ({ name, args }) => name === "update" && args.content !== undefined,
      ),
    addPage: (page: Partial<Page> = {}) =>
      ask<Id<"documents">>({ kind: "add", page }),
    getPage: (id: Id<"documents">) => ask<Page | null>({ kind: "get", id }),
    getPages: () => ask<Page[]>({ kind: "list" }),
  };
};

export type Backend = ReturnType<typeof createBackend>;
