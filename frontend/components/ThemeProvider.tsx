"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  isReady: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const STORAGE_KEY = "foodhub-theme";

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [theme, setThemeState] = useState<Theme>("light");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    const isPortal = pathname.startsWith("/delivery") || pathname.startsWith("/admin") || pathname.startsWith("/restaurant");
    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : isPortal
          ? "light"
          : mediaQuery.matches
            ? "dark"
            : "light";

    document.documentElement.classList.toggle("dark", initialTheme === "dark");
    setThemeState(initialTheme);
    setIsReady(true);

    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      const userPreference = window.localStorage.getItem(STORAGE_KEY);
      if (userPreference === "dark" || userPreference === "light") {
        return;
      }

      const nextTheme: Theme = event.matches ? "dark" : "light";
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      setThemeState(nextTheme);
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [pathname]);

  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    isReady,
    setTheme(nextTheme) {
      setThemeState(nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    },
    toggleTheme() {
      const nextTheme = theme === "dark" ? "light" : "dark";
      setThemeState(nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    }
  }), [isReady, theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
