import type { Config } from "tailwindcss";

// Identidade "Quadro de Operacoes" — ver project_ativapilot na memoria.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#e7e4da",
        panel: "#f4f2ec",
        ink: "#1b1a17",
        ink2: "#55514a",
        rule: "#cbc6b8",
        pine: "#0b6b55",
        "pine-d": "#084e3f",
        amber: "#d99a00",
        "amber-d": "#a87a00",
        coral: "#d9462c",
        board: "#14160f",
        board2: "#1d2016",
        boardink: "#ece8db",
        boardmut: "#8f917f",
        boardgreen: "#2fd0a6",
      },
      fontFamily: {
        display: ["Archivo", "system-ui", "sans-serif"],
        sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
