/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "'Inter'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          teal: "#0d9488",
          peach: "#6366f1",
          snow: "#f8fafc",
          steel: "#e2e8f0",
        },
        ink: "#0f172a",
        muted: "#64748b",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(16, 24, 40, 0.05)",
        card: "0 1px 3px 0 rgba(16, 24, 40, 0.08), 0 1px 2px -1px rgba(16, 24, 40, 0.06)",
        cardHover: "0 10px 25px -5px rgba(16, 24, 40, 0.08), 0 8px 10px -6px rgba(16, 24, 40, 0.04)",
        brand: "0 8px 24px -4px rgba(37, 99, 235, 0.25)",
        warm: "0 8px 24px -4px rgba(99, 102, 241, 0.2)",
      },
    },
  },
  plugins: [],
};
