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
        ember: "#c8391b",
        citrus: "#f2a93b",
        olive: "#2f6b3c",
        cream: "#f8f0e5",
        ink: "#3b2416",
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
