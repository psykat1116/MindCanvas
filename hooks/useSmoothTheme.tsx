import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

import { prefersReducedMotion } from "@/lib/motion";

/** Like useTheme, but the whole screen fades from one theme to the other. */
export const useSmoothTheme = () => {
  const { theme, setTheme } = useTheme();

  const setSmoothTheme = (next: string) => {
    if (!document.startViewTransition || prefersReducedMotion()) {
      setTheme(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  };

  return { theme, setTheme: setSmoothTheme };
};
