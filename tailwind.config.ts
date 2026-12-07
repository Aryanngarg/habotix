import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        glass: "var(--glass)",
        "glass-hover": "var(--glass-hover)",
        rim: "var(--rim)",
        "rim-active": "var(--rim-active)",
        accent: {
          DEFAULT: "#E4E4E7",
          alt: "#FFFFFF",
          soft: "rgba(255, 255, 255, 0.10)",
          30: "rgba(255, 255, 255, 0.24)",
          60: "rgba(255, 255, 255, 0.55)",
          ink: "#09090B",
        },
        rose: {
          DEFAULT: "#D4D4D8",
          deep: "#71717A",
          soft: "rgba(212, 212, 216, 0.14)",
        },
        "text-hi": "var(--text-hi)",
        "text-md": "var(--text-md)",
        tag: {
          sage: "#E4E4E7",
          gold: "#D4D4D8",
          coral: "#F4F4F5",
          lavender: "#A1A1AA",
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', "Fraunces", "Georgia", "serif"],
        sans: ['var(--font-geist)', "Inter", "sans-serif"],
      },
      fontSize: {
        "display-46": ["46px", { lineHeight: "1.06", letterSpacing: "-0.02em" }],
        "display-44": ["44px", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        "display-32": ["32px", { lineHeight: "1.12", letterSpacing: "-0.02em" }],
        "display-24": ["24px", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
        "ui-15": ["15px", { lineHeight: "1.75" }],
        "ui-14": ["14px", { lineHeight: "1.5" }],
        "ui-13": ["13px", { lineHeight: "1.4" }],
        "ui-12": ["12px", { lineHeight: "1.35" }],
        "ui-11": ["11px", { lineHeight: "1.3" }],
      },
      borderRadius: {
        panel: "24px",
        card: "24px",
        inner: "16px",
        input: "16px",
        pill: "999px",
      },
      boxShadow: {
        glass: "0 20px 60px rgba(0, 0, 0, 0.48)",
        "glass-drag": "0 28px 70px rgba(0, 0, 0, 0.65)",
        amber: "0 8px 28px rgba(255, 255, 255, 0.14)",
      },
      transitionTimingFunction: {
        lumen: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        fast: "160ms",
        lumen: "200ms",
        slow: "240ms",
      },
    },
  },
  plugins: [],
};

export default config;
