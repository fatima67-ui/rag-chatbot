/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0A0F1C",
          900: "#0F1626",
          800: "#131B2E",
          700: "#1B2540",
          600: "#28345A",
          500: "#3A4A73",
        },
        parchment: {
          50: "#FBF9F4",
          100: "#F4EFE3",
          200: "#ECE5D8",
          300: "#DCD1B8",
        },
        brass: {
          400: "#D8B478",
          500: "#C9A667",
          600: "#B08D4E",
          700: "#8F7139",
        },
        signal: {
          good: "#4FB286",
          warn: "#D9A24C",
          bad: "#D96C6C",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(0,0,0,0.35)",
        ledger: "inset 0 1px 0 rgba(201,166,103,0.15)",
      },
    },
  },
  plugins: [
    // Custom "light:" variant - the app is dark-by-default (ink theme),
    // and .light class on <html> switches to the parchment palette.
    function ({ addVariant }) {
      addVariant("light", ".light &");
    },
  ],
};
