import { useState } from "react";
import { Masthead } from "./components/Masthead";
import { Dashboard } from "./pages/Dashboard";
import { Placar } from "./pages/Placar";

export default function App() {
  const [view, setView] = useState<"painel" | "placar">("painel");
  return (
    <div
      className={
        view === "placar"
          ? "min-h-screen bg-board text-boardink"
          : "min-h-screen bg-paper"
      }
    >
      <Masthead view={view} onChange={setView} />
      {view === "painel" ? <Dashboard /> : <Placar />}
    </div>
  );
}
