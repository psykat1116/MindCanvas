import "server-only";
import { headers } from "next/headers";
import { ConvexHttpClient } from "convex/browser";
import { createClerkClient } from "@clerk/backend";

import { api } from "@/convex/_generated/api";

// Checked on every request rather than kept in EdgeStore's context cookie,
// which is set once and would outlive signing in, signing out or switching
const getSession = async () => {
  const clerk = createClerkClient({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  });
  const requestHeaders = new Headers(await headers());
  const host = requestHeaders.get("host") ?? "localhost";
  const state = await clerk.authenticateRequest(
    new Request(`https://${host}`, { headers: requestHeaders })
  );
  return state.isAuthenticated ? state.toAuth() : null;
};

export const getUserId = async () => (await getSession())?.userId ?? null;

/** Whether the person asking uploaded this file. */
export const canDeleteFile = async (url: string, owner?: string | null) => {
  const session = await getSession();
  if (!session) return false;
  if (owner) return owner === session.userId;

  // Uploaded before owners were recorded, so go by the page it's the cover of
  try {
    const token = await session.getToken({ template: "convex" });
    if (!token) return false;
    const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
    convex.setAuth(token);
    return await convex.query(api.document.ownsCover, { url });
  } catch (error) {
    console.error("Couldn't check who owns a file", error);
    return false;
  }
};
