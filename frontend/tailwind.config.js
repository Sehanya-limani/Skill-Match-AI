/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["DM Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        /* Color Planet palette */
        planet: {
          navy: "#285172",
          snow: "#E5EAEE",
          slate: "#8FA0AA",
          steel: "#B3C4CC",
          dim: "#78656B",
        },
        charcoal: { DEFAULT: "#78656B", dark: "#E5EAEE", light: "#FFFFFF" },
        brand: { teal: "#285172", tan: "#B3C4CC", peach: "#78656B", mint: "#285172", steel: "#B3C4CC", snow: "#E5EAEE" },
        ink: "#285172",
        muted: "#8FA0AA",
      },
      boxShadow: {
        brand: "0 8px 32px rgba(40, 81, 114, 0.22)",
        warm: "0 12px 40px rgba(179, 196, 204, 0.45)",
        card: "0 4px 24px rgba(40, 81, 114, 0.08), 0 1px 3px rgba(40, 81, 114, 0.06)",
      },
    },
  },
  plugins: [],
};
