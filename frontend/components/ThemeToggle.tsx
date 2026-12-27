"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { isReady, theme, toggleTheme } = useTheme();
  const isDark = isReady ? theme === "dark" : false;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line/20 bg-surface-soft px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:bg-cream sm:px-4 sm:tracking-[0.18em]"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
