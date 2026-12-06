import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        canvas: "#F2EAE3",
        surface: "#FFFFFF",
        almond: "#F7F1EC",
        linen: "#EDE2D8",
        borderNude: "#D4C0B2",
        espresso: {
          DEFAULT: "#1C120E",
          soft: "#2D1E17",
          secondary: "#3D2D25",
          muted: "#664F43",
        },
        cocoa: {
          DEFAULT: "#6D3E29",
          hover: "#512C1B",
        },
        blush: {
          DEFAULT: "#A8564B",
          tint: "#FCEEEB",
        },
        matcha: {
          DEFAULT: "#1F5132",
          tint: "#EEF6F0",
          border: "#B5D2BC",
        },
        terracotta: {
          DEFAULT: "#9E3B33",
          tint: "#FDECEB",
          border: "#E5B3AE",
        },
      },
      boxShadow: {
        pin: "0 4px 18px rgba(38, 22, 15, 0.08)",
        "pin-hover": "0 14px 32px rgba(38, 22, 15, 0.13)",
      },
    },
  },
  plugins: [],
};

export default config;
