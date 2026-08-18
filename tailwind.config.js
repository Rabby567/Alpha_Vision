/**
 * -------------------------------------------------------
 * File Name    : tailwind.config.js
 * Description  : Tailwind CSS configuration containing the
 *                AlphaVision dark trading-theme design
 *                tokens (colors, radius, fonts, shadows).
 * Author       : AlphaVision Team
 * -------------------------------------------------------
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0F172A",
        sidebar: "#111827",
        card: "#1E293B",
        border: "#334155",
        primary: "#3B82F6",
        success: "#22C55E",
        danger: "#EF4444",
        warning: "#F59E0B",
        text: "#F8FAFC",
        muted: "#94A3B8",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        soft: "0 4px 16px 0 rgba(0, 0, 0, 0.24)",
      },
    },
  },
  plugins: [],
};
