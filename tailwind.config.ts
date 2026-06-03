import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        clinic: {
          ink: "#111827",
          muted: "#667085",
          line: "#dfe5e8",
          surface: "#ffffff",
          canvas: "#f4f7f6",
          teal: "#087b73",
          tealDark: "#075e59",
        },
      },
      boxShadow: {
        panel: "0 16px 40px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
