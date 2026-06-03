import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        // Brand tokens (Phase 11.1)
        brand: {
          DEFAULT: "#1E3A5F",
          50: "#eef3f9",
          100: "#d6e2ef",
          600: "#1E3A5F",
          700: "#172d49",
          800: "#112236",
        },
        accent: {
          DEFAULT: "#D1991A",
          foreground: "#1A1A2E",
          600: "#b88516",
        },
        surface: "#F0F4FA",
        success: "#27AE60",
        warning: "#D35400",
        danger: "#C0392B",
        ink: {
          DEFAULT: "#1A1A2E",
          secondary: "#6B7280",
        },
        // shadcn-style semantic aliases
        border: "#e2e8f0",
        input: "#e2e8f0",
        ring: "#1E3A5F",
        background: "#ffffff",
        foreground: "#1A1A2E",
        muted: { DEFAULT: "#F0F4FA", foreground: "#6B7280" },
        destructive: { DEFAULT: "#C0392B", foreground: "#ffffff" },
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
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
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
