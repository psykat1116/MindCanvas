// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { edgeStoreRouter } from "@/lib/edgestoreRouter";

const session = vi.hoisted(() => ({
  userId: "ada" as string | null,
  ownsCover: vi.fn<() => Promise<boolean>>(),
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@clerk/backend", () => ({
  createClerkClient: () => ({
    authenticateRequest: async () => ({
      isAuthenticated: !!session.userId,
      toAuth: () => ({ userId: session.userId, getToken: async () => "token" }),
    }),
  }),
}));
vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    setAuth() {}
    query = session.ownsCover;
  },
}));

const rules = edgeStoreRouter.buckets.publicFiles._def;
const canUpload = () => rules.beforeUpload!({} as never);
const canDelete = (owner?: string) =>
  rules.beforeDelete!({
    ctx: {},
    fileInfo: { url: "https://files.test/a.png", metadata: { owner } },
  } as never);

beforeEach(() => {
  session.userId = "ada";
  session.ownsCover.mockReset().mockResolvedValue(false);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("files", () => {
  it("can be uploaded only when signed in, and remember who did it", async () => {
    expect(await canUpload()).toBe(true);
    expect(await rules.metadata!({} as never)).toEqual({ owner: "ada" });
    session.userId = null;
    expect(await canUpload()).toBe(false);
  });

  it("can be deleted only by their owner", async () => {
    expect(await canDelete("ada")).toBe(true);
    expect(await canDelete("bob")).toBe(false);
    session.userId = null;
    expect(await canDelete("ada")).toBe(false);
  });

  it("without a recorded owner, go by whose cover it is", async () => {
    expect(await canDelete()).toBe(false);
    session.ownsCover.mockResolvedValue(true);
    expect(await canDelete()).toBe(true);
    session.userId = null;
    expect(await canDelete()).toBe(false);
  });

  it("stay put when the check itself fails", async () => {
    session.ownsCover.mockRejectedValue(new Error("Offline"));
    expect(await canDelete()).toBe(false);
  });
});
