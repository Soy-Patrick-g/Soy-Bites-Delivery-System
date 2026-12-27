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
        ember: "#c45139",
        citrus: "#e8b85d",
        olive: "#456459",
        cream: "#f2f3ed",
        ink: "#192b25",
        luxury: "rgb(var(--color-luxury) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        serif: ["var(--font-display)", "serif"]
      },
      boxShadow: {
        soft: "0 14px 36px rgba(var(--shadow-color), 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
