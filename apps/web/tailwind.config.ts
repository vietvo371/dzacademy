import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#F97316",
          red: "#DC2626",
          gold: "#FBBF24",
          success: "#22C55E",
        },
        surface: {
          DEFAULT: "#111111",
          raised: "#1A1A1A",
          overlay: "#222222",
        },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #F97316, #DC2626)",
        "brand-gradient-subtle": "linear-gradient(135deg, #F9731620, #DC262620)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { transform: "translateY(8px)", opacity: "0" }, to: { transform: "translateY(0)", opacity: "1" } },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}

export default config
