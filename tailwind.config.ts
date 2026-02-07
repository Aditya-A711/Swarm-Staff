import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}", // Fallback if not using src
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;