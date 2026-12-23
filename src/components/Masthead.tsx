export type View = "painel" | "placar" | "registrar";

function Logo({ dark }: { dark: boolean }) {
  const stroke = dark ? "#ece8db" : "#1b1a17";
  const needle = dark ? "#2fd0a6" : "#0b6b55";
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="21"
        fill="none"
        stroke={stroke}
        strokeWidth="2.5"
      />
      <g stroke={stroke} strokeWidth="2">
        <line x1="24" y1="4" x2="24" y2="9" />
        <line x1="24" y1="39" x2="24" y2="44" />
        <line x1="4" y1="24" x2="9" y2="24" />
        <line x1="39" y1="24" x2="44" y2="24" />
      </g>
      <path d="M24 10 L29 25 L24 22 L19 25 Z" fill={needle} />
      <circle cx="24" cy="24" r="3.4" fill={stroke} />
    </svg>
  );
}

export function Masthead({
  view,
  onChange,
}: {
  view: View;
  onChange: (v: View) => void;
}) {
  const dark = view === "placar";
  const borderC = dark ? "border-boardink" : "border-ink";
  const onBg = dark ? "bg-boardink text-board" : "bg-ink text-paper";
  const txt = dark ? "text-boardink" : "text-ink";

  const Tab = ({ id, children }: { id: View; children: string }) => (
    <button
      onClick={() => onChange(id)}
      className={`px-4 py-2 font-display text-[13px] font-bold ${view === id ? onBg : txt}`}
    >
      {children}
    </button>
  );

  return (
    <header
      className={`border-b-2 ${borderC} ${dark ? "bg-board" : "bg-paper"}`}
    >
      <div
        className="mx-auto flex max-w-[1160px] items-center gap-3.5 px-5.5 py-4"
        style={{ paddingLeft: 22, paddingRight: 22 }}
      >
        <Logo dark={dark} />
        <div>
          <div
            className={`font-display text-2xl font-black leading-none ${txt}`}
          >
            Ativa
            <span className={dark ? "text-boardgreen" : "text-pine"}>
              Pilot
            </span>
          </div>
          <div
            className={`mt-0.5 text-[13px] ${dark ? "text-boardmut" : "text-ink2"}`}
          >
            Quadro de ativações — NOC
          </div>
        </div>
        <div className={`ml-auto flex border-2 ${borderC}`}>
          <Tab id="painel">Painel</Tab>
          <div className={`w-px ${dark ? "bg-boardink" : "bg-ink"}`} />
          <Tab id="placar">Placar ao Vivo</Tab>
          <div className={`w-px ${dark ? "bg-boardink" : "bg-ink"}`} />
          <Tab id="registrar">Registrar</Tab>
        </div>
      </div>
    </header>
  );
}
