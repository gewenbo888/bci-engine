import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // deep neural void — near-black with a cold blue-violet undertone
        void: {
          950: "#04060f",
          900: "#080c1e",
          800: "#0d1430",
          700: "#141d44",
          600: "#1d2858",
          500: "#29356e",
        },
        // synapse — electric cyan-blue, the signal / structural pole
        flux: {
          600: "#1488d6",
          500: "#3ad0ff",
          400: "#8fe3ff",
        },
        // neuro — cognition violet, the mind / dominant pole
        iris: {
          600: "#6d3fe6",
          500: "#9b6cff",
          400: "#c4abff",
        },
        // axon — bioluminescent teal, neural firing / living tissue
        axon: {
          600: "#0d9488",
          500: "#2dd4bf",
          400: "#6ef0dd",
        },
        // signal — firing amber, spikes / energy / attention
        gold: {
          600: "#cf9b2e",
          500: "#f5c24d",
          400: "#ffd97a",
          300: "#ffe9b3",
          200: "#fff3d6",
        },
        // alert rose — risk, neural power, ethics, collapse
        plasm: {
          600: "#cf3a78",
          500: "#ff5d8f",
          400: "#ff93b6",
        },
        ink: {
          50: "#f5f6ff",
          100: "#e7eafb",
          300: "#b0b5d8",
          500: "#767ba2",
        },
      },
      fontFamily: {
        display: ['"Sora"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ['"Spectral"', "ui-serif", "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        zh: ['"Noto Serif SC"', "serif"],
        zhsans: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        panel: "inset 0 1px 0 rgba(58,208,255,0.07), 0 24px 64px -30px rgba(0,0,0,0.95)",
        glow: "0 0 48px -10px rgba(58,208,255,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
