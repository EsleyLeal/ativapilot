export type View = "painel" | "placar" | "gerar" | "ferramentas";
type Theme = "light" | "dark";

function Logo() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="text-ink"
    >
      <circle
        cx="24"
        cy="24"
        r="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <g stroke="currentColor" strokeWidth="2">
        <line x1="24" y1="4" x2="24" y2="9" />
        <line x1="24" y1="39" x2="24" y2="44" />
        <line x1="4" y1="24" x2="9" y2="24" />
        <line x1="39" y1="24" x2="44" y2="24" />
      </g>
      <path d="M24 10 L29 25 L24 22 L19 25 Z" className="fill-pine" />
      <circle cx="24" cy="24" r="3.4" fill="currentColor" />
    </svg>
  );
}

function IconeTema({ theme }: { theme: Theme }) {
  // No modo claro mostra a lua (clique → escuro); no escuro mostra o sol.
  return theme === "dark" ? (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="12" y1="2" x2="12" y2="5" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="2" y1="12" x2="5" y2="12" />
        <line x1="19" y1="12" x2="22" y2="12" />
        <line x1="4.5" y1="4.5" x2="6.6" y2="6.6" />
        <line x1="17.4" y1="17.4" x2="19.5" y2="19.5" />
        <line x1="4.5" y1="19.5" x2="6.6" y2="17.4" />
        <line x1="17.4" y1="6.6" x2="19.5" y2="4.5" />
      </g>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Masthead({
  view,
  onChange,
  theme,
  onToggleTheme,
}: {
  view: View;
  onChange: (v: View) => void;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const Tab = ({ id, children }: { id: View; children: string }) => (
    <button
      onClick={() => onChange(id)}
      className={`px-3.5 py-1.5 font-display text-[13px] font-bold ${
        view === id ? "bg-ink text-paper" : "text-ink"
      }`}
    >
      {children}
    </button>
  );

  return (
    <header className="border-b-2 border-ink bg-paper">
      <div
        className="mx-auto flex max-w-[1160px] items-center gap-3 py-3"
        style={{ paddingLeft: 22, paddingRight: 22 }}
      >
        <Logo />
        <div>
          <div className="font-display text-xl font-black leading-none text-ink">
            Ativa<span className="text-pine">Pilot</span>
          </div>
          <div className="mt-0.5 text-[12px] text-ink2">
            Quadro de ativações — NOC
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          {view !== "placar" && (
            <button
              onClick={onToggleTheme}
              title={theme === "dark" ? "Tema claro" : "Tema escuro"}
              aria-label="Alternar tema claro e escuro"
              className="flex h-8 w-8 items-center justify-center border-2 border-ink text-ink hover:bg-ink hover:text-paper"
            >
              <IconeTema theme={theme} />
            </button>
          )}
          <div className="flex border-2 border-ink">
            <Tab id="painel">Painel</Tab>
            <div className="w-px bg-ink" />
            <Tab id="placar">Placar ao Vivo</Tab>
            <div className="w-px bg-ink" />
            <Tab id="gerar">Ativar</Tab>
            <div className="w-px bg-ink" />
            <Tab id="ferramentas">Ferramentas</Tab>
          </div>
        </div>
      </div>
    </header>
  );
}
