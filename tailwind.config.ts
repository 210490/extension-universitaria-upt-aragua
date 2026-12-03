import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        institucional: {
          50: "#EEF3FA",
          100: "#DCE7F5",
          200: "#BACEEB",
          300: "#8DACD9",
          400: "#5B83BF",
          500: "#2F5F9E",
          600: "#1D4ED8",
          700: "#0A2540",
          800: "#081E33",
          900: "#061627",
        },
        electrico: "#1D4ED8",
        pizarra: "#334155",
        borde: "#E2E8F0",
        nube: "#F4F6F9",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: [
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(10,37,64,0.04), 0 8px 24px -12px rgba(10,37,64,0.18)",
        "card-hover": "0 12px 40px -12px rgba(10,37,64,0.28)",
        glow: "0 0 0 1px rgba(29,78,216,0.15), 0 18px 60px -20px rgba(29,78,216,0.45)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, rgba(244,246,249,0) 0%, #FFFFFF 100%)",
        "hero-radial":
          "radial-gradient(1200px 600px at 70% 10%, #EAF1FF 0%, #FFFFFF 55%, #F4F6F9 100%)",
      },
      animation: {
        "fade-up": "fadeUp .7s ease-out both",
        float: "float 7s ease-in-out infinite",
        "pulse-soft": "pulseSoft 3.5s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        pulseSoft: {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
