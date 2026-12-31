"use client";
import { Monitor, Moon, Sun } from "lucide-react";

import { useSmoothTheme } from "@/hooks/useSmoothTheme";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

/** Every theme in plain sight. Render on the client only. */
const ThemePicker = () => {
  const { theme, setTheme } = useSmoothTheme();

  return (
    <div
      role="group"
      aria-label="Theme"
      className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
    >
      {THEMES.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex h-9 items-center justify-center gap-2 rounded-md text-sm text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            theme === value &&
              "bg-background font-medium text-foreground shadow-xs dark:bg-foreground/10"
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  );
};

export default ThemePicker;
