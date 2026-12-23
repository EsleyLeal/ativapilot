import { useMemo, useState } from "react";
import { analisarMac } from "../lib/provisionamento";

const inputCls =
  "w-full border border-rule bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-pine";

export function Ferramentas() {
  const [texto, setTexto] = useState("");
  const [copiado, setCopiado] = useState(false);

  const linhas = useMemo(
    () =>
      texto
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map(analisarMac),
    [texto],
  );

  const identificados = linhas.filter(
    (l) => l.vendor && l.vendor !== "não identificado",
  ).length;

  async function copiar() {
    if (!linhas.length) return;
    const txt = linhas
      .map((l) =>
        l.status === "invalido"
          ? `${l.entrada}\tinválido`
          : `${l.formatado}\t${l.vendor}`,
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(txt);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1160px] px-[22px] pb-10">
      <div className="flex flex-wrap items-baseline gap-3 pb-1 pt-4">
        <h2 className="font-display text-2xl font-black tracking-tight">
          Ferramentas
        </h2>
        <span className="text-[13px] text-ink2">
          utilitários rápidos do dia a dia
        </span>
      </div>

      <div className="mt-4 border border-rule bg-panel p-4">
        <h3 className="font-display text-[15px] font-extrabold">
          Visualizador de MAC
        </h3>
        <p className="mt-0.5 text-[13px] text-ink2">
          Cole um ou vários MACs (um por linha), em qualquer formato. Identifica
          o fabricante pelo OUI (3 primeiros octetos). Base pública; sem dado
          interno.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-[340px_1fr]">
          <div>
            <textarea
              className={`${inputCls} h-44 resize-none font-sans`}
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                setCopiado(false);
              }}
              placeholder={"00:25:9e:11:22:33\n4857-5400-aabb\n70A8E3AABBCC"}
            />
            <div className="mt-2 text-[12px] text-ink2">
              {linhas.length} MAC(s) · {identificados} identificado(s)
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-[13px] font-bold text-ink2">
                Resultado
              </span>
              {linhas.length > 0 && (
                <button
                  onClick={copiar}
                  className="border border-ink px-3 py-1 font-display text-[12px] font-bold hover:bg-ink hover:text-paper"
                >
                  {copiado ? "Copiado ✓" : "Copiar"}
                </button>
              )}
            </div>

            {linhas.length === 0 ? (
              <div className="border border-dashed border-rule p-4 text-[13px] text-ink2">
                Cole os MACs ao lado. O fabricante aparece aqui.
              </div>
            ) : (
              <div className="divide-y divide-rule border border-rule">
                {linhas.map((l, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-3 py-2 text-[13px]"
                  >
                    <span className="min-w-[8.5rem] font-mono text-ink">
                      {l.status === "invalido" ? l.entrada : l.formatado}
                    </span>
                    <span className="ml-auto">
                      <Vendor info={l} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Vendor({ info }: { info: ReturnType<typeof analisarMac> }) {
  if (info.status === "invalido")
    return (
      <span className="font-display text-[12px] font-bold text-coral">
        inválido
      </span>
    );
  const naoId = info.vendor === "não identificado";
  return (
    <span className="flex items-center gap-2">
      <span
        className={`px-2 py-0.5 font-display text-[12px] font-bold ${
          naoId ? "bg-rule text-ink2" : "bg-pine text-paper"
        }`}
      >
        {info.vendor}
      </span>
      {info.status === "parcial" && (
        <span className="text-[11px] text-amber-d">
          OUI ok · MAC incompleto
        </span>
      )}
    </span>
  );
}
