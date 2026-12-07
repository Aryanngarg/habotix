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
          DEFAULT: "#F59E0B",
          alt: "#FF7A45",
          soft: "rgba(245, 158, 11, 0.15)",
          30: "rgba(245, 158, 11, 0.30)",
          60: "rgba(245, 158, 11, 0.60)",
          ink: "#1A0A05",
        },
        rose: {
          DEFAULT: "#FB7185",
          deep: "#E11D48",
          soft: "rgba(251, 113, 133, 0.15)",
        },
        "text-hi": "var(--text-hi)",
        "text-md": "var(--text-md)",
        tag: {
          sage: "#34D399",
          gold: "#FBBF24",
          coral: "#FB7185",
          lavender: "#C084FC",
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
        glass: "0 20px 60px rgba(0, 0, 0, 0.45)",
        "glass-drag": "0 28px 70px rgba(0, 0, 0, 0.65)",
        amber: "0 8px 28px rgba(245, 158, 11, 0.25)",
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
