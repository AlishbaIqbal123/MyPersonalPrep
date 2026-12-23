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
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        canvas: "#F6F4F0",
        surface: "#FFFFFF",
        almond: "#EDE9E2",
        linen: "#E5DFD5",
        borderNude: "#DDD7CE",
        espresso: {
          DEFAULT: "#15171A",
          soft: "#272A30",
          secondary: "#464A52",
          muted: "#6E737D",
        },
        cocoa: {
          DEFAULT: "#C2410C",
          hover: "#9A3412",
        },
        blush: {
          DEFAULT: "#C2410C",
          tint: "#FFF1EB",
        },
        matcha: {
          DEFAULT: "#166534",
          tint: "#ECFDF3",
          border: "#B7E4C7",
        },
        terracotta: {
          DEFAULT: "#991B1B",
          tint: "#FEF2F2",
          border: "#FECACA",
        },
      },
      boxShadow: {
        pin: "0 1px 2px rgba(21, 23, 26, 0.04)",
        "pin-hover": "0 8px 24px rgba(21, 23, 26, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
