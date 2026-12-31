import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

const root = { find: /^@\//, replacement: path("./") };
const stub = (find: string, file: string) => ({
  find: new RegExp(`^${find}$`),
  replacement: path(`./tests/stubs/${file}`),
});

export default defineConfig({
  test: {
    projects: [
      {
        // The database functions, in a stand-in for Convex's own runtime
        resolve: { alias: [root] },
        test: {
          name: "convex",
          include: ["convex/**/*.test.ts"],
          environment: "edge-runtime",
        },
      },
      {
        resolve: { alias: [root, stub("server-only", "empty.ts")] },
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          environment: "jsdom",
        },
      },
      {
        // The real components and database functions in a real browser. Only
        // what needs a server or an account is replaced.
        plugins: [react()],
        define: { "process.env": {} },
        resolve: {
          alias: [
            stub("next/navigation", "navigation.ts"),
            stub("next/link", "link.tsx"),
            stub("next/image", "image.tsx"),
            stub("next/dynamic", "dynamic.tsx"),
            stub("@clerk/react", "clerk.tsx"),
            stub("@/lib/edgestore", "edgestore.ts"),
            stub("node:async_hooks", "asyncHooks.ts"),
            root,
          ],
        },
        optimizeDeps: {
          // Found up front, since finding one midway reloads the tests
          entries: ["app/**/*.tsx", "components/**/*.tsx", "tests/browser/**"],
          exclude: ["convex-test"],
        },
        test: {
          name: "browser",
          include: ["tests/browser/**/*.test.tsx"],
          setupFiles: ["tests/browser/setup.ts"],
          testTimeout: 20_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            viewport: { width: 1280, height: 800 },
            screenshotFailures: false,
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
