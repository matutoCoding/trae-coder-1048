/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ocean: {
          50: "#E6F4F8",
          100: "#C2E4EF",
          200: "#8FCDE0",
          300: "#5CB5D1",
          400: "#2E9DC2",
          500: "#0E7C86",
          600: "#0B656D",
          700: "#084E54",
          800: "#05373B",
          900: "#031F22",
          950: "#010D0F",
        },
        deep: {
          50: "#E6EEFA",
          100: "#C2D4F4",
          200: "#8FB1E9",
          300: "#5C8EDF",
          400: "#2F6BD4",
          500: "#2563EB",
          600: "#1D4FB9",
          700: "#163B8B",
          800: "#0E275C",
          900: "#0A2540",
          950: "#051220",
        },
        abyss: {
          DEFAULT: "#0B1220",
          light: "#0F172A",
          dark: "#050911",
        },
      },
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        sans: ["'Noto Sans SC'", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "ripple": "ripple 3s ease-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(14, 124, 134, 0.3), 0 0 10px rgba(14, 124, 134, 0.2)" },
          "100%": { boxShadow: "0 0 20px rgba(14, 124, 134, 0.6), 0 0 30px rgba(14, 124, 134, 0.4)" },
        },
        ripple: {
          "0%": { transform: "scale(0.8)", opacity: "0.8" },
          "100%": { transform: "scale(2)", opacity: "0" },
        },
      },
      backgroundImage: {
        "grid-ocean": "linear-gradient(rgba(14, 124, 134, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(14, 124, 134, 0.08) 1px, transparent 1px)",
        "radial-glow": "radial-gradient(ellipse at top, rgba(37, 99, 235, 0.15), transparent 70%)",
      },
    },
  },
  plugins: [],
};
