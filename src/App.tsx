import { useEffect, useState } from "react";
import { Masthead, type View } from "./components/Masthead";
import { Dashboard } from "./pages/Dashboard";
import { Placar } from "./pages/Placar";
import { Gerar } from "./pages/Gerar";
import { Ferramentas } from "./pages/Ferramentas";

type Theme = "light" | "dark";

export default function App() {
  const [view, setView] = useState<View>("painel");
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("tema") as Theme) || "light",
  );

  // Placar ao Vivo é sempre escuro (telão); nas outras telas vale a escolha do usuário.
  useEffect(() => {
    const efetivo = view === "placar" ? "dark" : theme;
    document.documentElement.dataset.theme = efetivo;
  }, [view, theme]);

  function alternarTema() {
    setTheme((t) => {
      const novo = t === "dark" ? "light" : "dark";
      localStorage.setItem("tema", novo);
      return novo;
    });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Masthead
        view={view}
        onChange={setView}
        theme={theme}
        onToggleTheme={alternarTema}
      />
      {view === "painel" && <Dashboard />}
      {view === "placar" && <Placar />}
      {view === "gerar" && <Gerar />}
      {view === "ferramentas" && <Ferramentas />}
    </div>
  );
}
