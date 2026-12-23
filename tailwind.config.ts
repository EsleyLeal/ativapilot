import type { Config } from "tailwindcss";

// Identidade "Quadro de Operacoes" — ver project_ativapilot na memoria.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Tokens que trocam com o tema (ver variáveis em src/index.css).
        paper: "rgb(var(--paper) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        ink2: "rgb(var(--ink2) / <alpha-value>)",
        rule: "rgb(var(--rule) / <alpha-value>)",
        pine: "rgb(var(--pine) / <alpha-value>)",
        "pine-d": "rgb(var(--pine-d) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        "amber-d": "rgb(var(--amber-d) / <alpha-value>)",
        coral: "rgb(var(--coral) / <alpha-value>)",
        // Board = sempre escuro (Placar ao Vivo e painéis de resultado).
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
