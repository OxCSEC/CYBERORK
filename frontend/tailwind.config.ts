import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#0b1220",
        panel: "#121a2b",
        panel2: "#182235",
        line: "#25324a",
        text: "#e6edf7",
        muted: "#91a0b8",
        accent: "#58a6ff",
        accent2: "#37c5f3",
        success: "#2fbf71",
        warn: "#f4b860",
        danger: "#ff6b7a",
      },
      fontFamily: {
        sans: ["'Manrope'", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        panel: "0 24px 80px rgba(3, 8, 20, 0.45)",
      },
      backgroundImage: {
        lattice: "radial-gradient(circle at 1px 1px, rgba(145, 160, 184, 0.1) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
} satisfies Config;
