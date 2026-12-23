import { useDashboard } from "../lib/api";
import { type LinhaPlacar } from "../lib/mockData";

const TOTAL_LEDS = 10;

function Leds({
  pontos,
  meta,
  lider,
}: {
  pontos: number;
  meta: number;
  lider?: boolean;
}) {
  const acesos = Math.min(TOTAL_LEDS, Math.round((pontos / meta) * TOTAL_LEDS));
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: TOTAL_LEDS }).map((_, i) => (
        <span
          key={i}
          className="h-4 flex-1"
          style={{
            background:
              i < acesos ? (lider ? "#d99a00" : "#2fd0a6") : "#2b2e20",
          }}
        />
      ))}
    </div>
  );
}

function Slat({ linha }: { linha: LinhaPlacar }) {
  const borda = linha.metaBatida
    ? "#2fd0a6"
    : linha.lider
      ? "#d99a00"
      : "#333527";
  const sub = linha.metaBatida ? "meta batida" : `${linha.hoje} hoje`;
  return (
    <div
      className="my-2.5 grid grid-cols-[48px_52px_1fr_130px] items-center gap-4 bg-board2 py-3.5 pl-4 pr-5 md:grid-cols-[54px_56px_1fr_300px_130px]"
      style={{ borderLeft: `5px solid ${borda}` }}
    >
      <div
        className={`font-display text-[26px] font-black ${linha.lider ? "text-amber" : "text-boardmut"}`}
      >
        {linha.pos}
      </div>
      <div className="flex h-[52px] w-[52px] items-center justify-center bg-[#cfccbd] font-display text-[19px] font-extrabold text-board">
        {linha.iniciais}
      </div>
      <div>
        <div className="font-display text-[19px] font-extrabold">
          {linha.nome}
        </div>
        <div className="mt-0.5 text-[12.5px] text-boardmut">{sub}</div>
      </div>
      <div className="hidden md:block">
        <Leds pontos={linha.pontos} meta={linha.meta} lider={linha.lider} />
      </div>
      <div className="text-right font-display text-3xl font-black">
        {linha.pontos}
        <small className="block font-sans text-xs font-medium text-boardmut">
          de {linha.meta}
        </small>
      </div>
    </div>
  );
}

export function Placar() {
  const { placar } = useDashboard();
  return (
    <div className="mx-auto max-w-[1160px] px-[22px]">
      <div className="flex items-baseline gap-3.5 pb-2.5 pt-6">
        <h2 className="font-display text-2xl font-black tracking-tight">
          Meta de dezembro
        </h2>
        <span className="text-[13px] text-boardmut">renova todo mês</span>
        <span className="ml-auto flex items-center gap-2 font-display text-[13px] font-bold text-[#ff6a4d]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6a4d]" />
          No ar
        </span>
      </div>

      {placar.map((l) => (
        <Slat key={l.pos} linha={l} />
      ))}

      <div className="py-4 pb-8 text-xs text-boardmut">
        Soma ativações + tratativas, 1 ponto cada. Meta mensal por analista,
        configurável.
      </div>
    </div>
  );
}
