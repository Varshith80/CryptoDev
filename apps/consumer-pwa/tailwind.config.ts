import type { Config } from "tailwindcss";

const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#3b82f6",
          dark: "#2563eb",
        },
        success: {
          DEFAULT: "#10b981",
          dark: "#059669",
        },
        danger: {
          DEFAULT: "#ef4444",
          dark: "#dc2626",
        },
        warning: {
          DEFAULT: "#f59e0b",
          dark: "#d97706",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;

