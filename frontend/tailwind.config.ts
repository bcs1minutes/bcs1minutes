import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#101827",
        navyLight: "#162032",
        offwhite: "#F5F3ED",
        brandYellow: "#FFD54A",
        brandCyan: "#43C6DB",
      },
      fontFamily: {
        sans: ["var(--font-hind-siliguri)", "var(--font-inter)", "system-ui", "sans-serif"],
        english: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 39, 0.04), 0 4px 12px rgba(16, 24, 39, 0.03)",
        "card-hover": "0 8px 24px rgba(16, 24, 39, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
