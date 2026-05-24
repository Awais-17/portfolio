import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        helios: {
          black: "#000000",
          green: "#00ff41",
          "green-dim": "#00cc33",
          gray: "#888888",
          dark: "#1a1a1a",
        },
      },
      fontFamily: {
        mono: ["'Space Mono'", "'Courier New'", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px #00ff41, 0 0 10px #00ff41" },
          "100%": { boxShadow: "0 0 20px #00ff41, 0 0 40px #00ff41" },
        },
      },
    },
  },
  plugins: [],
};

export default config;