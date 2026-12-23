import { useState } from "react";
import { Masthead, type View } from "./components/Masthead";
import { Dashboard } from "./pages/Dashboard";
import { Placar } from "./pages/Placar";
import { Registrar } from "./pages/Registrar";

export default function App() {
  const [view, setView] = useState<View>("painel");
  return (
    <div
      className={
        view === "placar"
          ? "min-h-screen bg-board text-boardink"
          : "min-h-screen bg-paper"
      }
    >
      <Masthead view={view} onChange={setView} />
      {view === "painel" && <Dashboard />}
      {view === "placar" && <Placar />}
      {view === "registrar" && <Registrar />}
    </div>
  );
}
