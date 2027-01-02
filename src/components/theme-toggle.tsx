"use client";

import { useSyncExternalStore } from "react";
import { currentTheme, onThemeChange, setTheme } from "@/lib/theme";
import { Icon } from "./ui";

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    onThemeChange,
    currentTheme,
    () => "light" as const,
  );
  const other = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      aria-label={`Switch to ${other} mode`}
      onClick={() => setTheme(other)}
      className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-soft"
    >
      <Icon name={other === "dark" ? "moon" : "sun"} />
    </button>
  );
}
