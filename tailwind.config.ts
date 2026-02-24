import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        background: {
          DEFAULT: "#0F1117",
          secondary: "#1A1D27",
          elevated: "#22263A",
        },
        border: {
          DEFAULT: "#2E3347",
        },
        accent: {
          primary: "#6C63FF",
          secondary: "#3ECFCF",
          foreground: "#F1F5F9",
        },
        status: {
          green: "#22C55E",
          amber: "#F59E0B",
          red: "#EF4444",
          blue: "#3B82F6",
        },
        text: {
          primary: "#F1F5F9",
          secondary: "#94A3B8",
          disabled: "#475569",
        },
        primary: {
          DEFAULT: "#6C63FF",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#22263A",
          foreground: "#F1F5F9",
        },
        destructive: {
          DEFAULT: "#EF4444",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#1A1D27",
          foreground: "#94A3B8",
        },
        popover: {
          DEFAULT: "#22263A",
          foreground: "#F1F5F9",
        },
        card: {
          DEFAULT: "#1A1D27",
          foreground: "#F1F5F9",
        },
      },
      borderRadius: {
        lg: "12px",
        md: "8px",
        sm: "4px",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
