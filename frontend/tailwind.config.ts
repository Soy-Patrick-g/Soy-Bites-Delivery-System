import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ember: "var(--brand-primary)",
        citrus: "var(--brand-accent)",
        olive: "var(--brand-success)",
        cream: "var(--surface-soft)",
        ink: "var(--text-main)",
        luxury: "rgb(var(--color-luxury) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)"
      },
      fontFamily: {
        sans: ["DM Sans", "var(--font-sans)", "sans-serif"],
        serif: ["Bricolage Grotesque", "var(--font-display)", "sans-serif"]
      },
      boxShadow: {
        soft: "0 14px 36px rgba(var(--shadow-color), 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
