"use client";
import "./globals.css";
import { instrument } from "@/lib/fonts";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/ErrorPage";

// The theme provider is part of what failed, so work it out here
const isDark = () => {
  if (typeof window === "undefined") return false;
  let theme: string | null = null;
  try {
    theme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Storage can be blocked; the device's setting will do
  }
  if (theme === "light" || theme === "dark") return theme === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

/** The last resort, for when the app's own layout can't load. */
const GlobalError = (props: { error: unknown; retry: () => void }) => (
  <html
    lang="en"
    className={`${instrument.variable} ${isDark() ? "dark" : ""}`}
    suppressHydrationWarning
  >
    <body>
      <title>Something went wrong · MindCanvas</title>
      <ErrorPage {...props}>
        <Button variant="outline" asChild>
          {/* A full page load, to start over from a clean slate */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Go home</a>
        </Button>
      </ErrorPage>
    </body>
  </html>
);

export default GlobalError;
