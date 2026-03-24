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
        terra: {
          50:  "#fef4f4",
          100: "#fde0e0",
          200: "#fbbcbc",
          400: "#f57373",
          600: "#f27373",
          800: "#c94040",
          900: "#8b1f1f",
        },
        plum: {
          50:  "#f5eef4",
          100: "#e8d4e6",
          200: "#d4abcf",
          400: "#8b5285",
          600: "#593254",
          800: "#3d1f3a",
          900: "#26112a",
        },
        sage: {
          50:  "#fdf4f2",
          100: "#f7e9e6",
          200: "#eecec7",
          400: "#ddbcc3",
          600: "#c49aab",
          800: "#8a5e6e",
          900: "#5c3346",
        },
        warm: {
          50:  "#f7e9e6",
          100: "#f2dbd6",
          200: "#e4c4bb",
          400: "#e4a695",
          600: "#c47d6e",
          800: "#593254",
          900: "#3d1f3a",
        },
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "Georgia", "serif"],
        body: ["var(--font-outfit)", "system-ui", "sans-serif"],
        mono: ["var(--font-dm-mono)", "monospace"],
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "draw": "draw 1s ease-out forwards",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      backgroundImage: {
        "warm-grain": "url('/grain.svg')",
      },
    },
  },
  plugins: [],
};
export default config;
