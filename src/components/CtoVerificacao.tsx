import { useState } from "react";
import { postAtivacao } from "../lib/api";
import {
  OLT_OPTIONS,
  FIBRA_CORES,
  gerarCto,
  ctoEstadoInicial,
  type CtoEstado,
  type PortaCto,
  type FibraCto,
  type Servico,
} from "../lib/provisionamento";

const inputCls =
  "w-full border border-rule bg-panel px-2.5 py-1.5 text-[13px] text-ink outline-none focus:border-pine";
const labelCls = "mb-1 block font-display text-[12px] font-bold text-ink2";
const maiusc = (s: string) => s.toUpperCase();

const oltLabel = (o: (typeof OLT_OPTIONS)[number]) =>
  `${o.name} (${o.vendor}${o.type ? " · " + o.type : ""})`;

// Cores das fibras só para exibição (padrão EIA/TIA) — informação pública.
const CORES_HEX: Record<string, string> = {
  Azul: "#2f6fed",
  Laranja: "#ea7317",
  Verde: "#16a34a",
  Marrom: "#8b5a2b",
  Cinza: "#9ca3af",
  Branco: "#eef0f2",
  Vermelho: "#dc2626",
  Preto: "#111827",
  Amarelo: "#eab308",
  Violeta: "#7c3aed",
  Rosa: "#ec4899",
  Aqua: "#22d3ee",
};

// Estado de uma porta/fibra: OK → Validar → Sem código → OK.
function proximoStatus(c: boolean, s: boolean) {
  if (!c && !s) return { cancelado: true, semCodigo: false };
  if (c && !s) return { cancelado: false, semCodigo: true };
  return { cancelado: false, semCodigo: false };
}
function corStatus(nome: string, c: boolean, s: boolean) {
  if (s) return "coral";
  if (c) return "amber";
  if (nome.trim()) return "pine";
  return "livre";
}
const BADGE: Record<string, string> = {
  coral: "bg-coral text-white",
  amber: "bg-amber text-ink",
  pine: "bg-pine text-paper",
  livre: "bg-rule text-ink2",
};
const CELULA: Record<string, string> = {
  coral: "border-coral bg-coral/10",
  amber: "border-amber bg-amber/10",
  pine: "border-pine bg-pine/10",
  livre: "border-rule bg-panel",
};

export function CtoVerificacao({ servico }: { servico: Servico }) {
  const [e, setE] = useState<CtoEstado>(ctoEstadoInicial);
  const [saida, setSaida] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  function patch(p: Partial<CtoEstado>) {
    setE((prev) => ({ ...prev, ...p }));
  }
  function setQtd(q: 8 | 16) {
    setE((prev) => ({
      ...prev,
      qtdPortas: q,
      portas: Array.from(
        { length: q },
        (_, i) =>
          prev.portas[i] ?? { nome: "", cancelado: false, semCodigo: false },
      ),
    }));
  }
  function setPorta(i: number, p: Partial<PortaCto>) {
    setE((prev) => ({
      ...prev,
      portas: prev.portas.map((x, idx) => (idx === i ? { ...x, ...p } : x)),
    }));
  }
  function ciclarPorta(i: number) {
    setE((prev) => ({
      ...prev,
      portas: prev.portas.map((x, idx) =>
        idx === i ? { ...x, ...proximoStatus(x.cancelado, x.semCodigo) } : x,
      ),
    }));
  }
  function addFibra(cor: string) {
    if (e.fibras.filter((f) => f.cor === cor).length >= 2) return;
    setE((prev) => ({
      ...prev,
      fibras: [
        ...prev.fibras,
        { cor, nome: "", cancelado: false, semCodigo: false },
      ],
    }));
  }
  function setFibra(i: number, p: Partial<FibraCto>) {
    setE((prev) => ({
      ...prev,
      fibras: prev.fibras.map((x, idx) => (idx === i ? { ...x, ...p } : x)),
    }));
  }
  function ciclarFibra(i: number) {
    setE((prev) => ({
      ...prev,
      fibras: prev.fibras.map((x, idx) =>
        idx === i ? { ...x, ...proximoStatus(x.cancelado, x.semCodigo) } : x,
      ),
    }));
  }
  function removeFibra(i: number) {
    setE((prev) => ({
      ...prev,
      fibras: prev.fibras.filter((_, idx) => idx !== i),
    }));
  }

  async function gerar() {
    const faltando: string[] = [];
    if (!e.technician.trim()) faltando.push("Técnico");
    if (!e.olt) faltando.push("OLT");
    if (!e.cto.trim()) faltando.push("CTO");
    if (faltando.length) {
      setErro(`Preencha os campos obrigatórios (*): ${faltando.join(", ")}.`);
      setSaida(null);
      setMsg(null);
      return;
    }
    setErro(null);
    setSaida(gerarCto(e));
    setCopiado(false);
    const ok = await postAtivacao({
      cliente: `CTO ${e.cto}`,
      tecnico: e.technician || undefined,
      dataAtivacao: new Date().toISOString().slice(0, 10),
      tipo: servico.tipoAtivacao,
      regiao: "",
      obs: [servico.label, e.olt && `OLT ${e.olt}`, `CTO ${e.modo}`]
        .filter(Boolean)
        .join(" · "),
    });
    setMsg(
      ok
        ? "Verificação gerada e registrada no painel."
        : "Verificação gerada (demo: sem backend, o painel não foi atualizado).",
    );
  }

  async function copiar() {
    if (!saida) return;
    try {
      await navigator.clipboard.writeText(saida);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  const tab = (modo: CtoEstado["modo"], texto: string) => (
    <button
      type="button"
      onClick={() => patch({ modo })}
      className={`px-3.5 py-1.5 font-display text-[13px] font-bold ${
        e.modo === modo
          ? "bg-ink text-paper"
          : "border border-rule bg-panel text-ink2 hover:text-ink"
      }`}
    >
      {texto}
    </button>
  );

  return (
    <>
      {(msg || erro) && (
        <div
          className={`mb-4 border-l-4 px-4 py-2.5 text-[13px] ${
            erro
              ? "border-coral bg-coral/10 text-coral"
              : "border-pine bg-pine/10 text-pine-d"
          }`}
        >
          {erro ?? msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {/* Cabeçalho */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="block">
              <span className={labelCls}>
                Técnico<span className="text-coral"> *</span>
              </span>
              <input
                className={inputCls}
                value={e.technician}
                onChange={(ev) =>
                  patch({ technician: maiusc(ev.target.value) })
                }
                placeholder="Téc. 07"
              />
            </label>
            <label className="block">
              <span className={labelCls}>
                CTO<span className="text-coral"> *</span>
              </span>
              <input
                className={inputCls}
                value={e.cto}
                onChange={(ev) => patch({ cto: maiusc(ev.target.value) })}
                placeholder="CTO-07"
              />
            </label>
            <label className="col-span-2 block">
              <span className={labelCls}>
                OLT<span className="text-coral"> *</span>
              </span>
              <select
                className={inputCls}
                value={e.olt}
                onChange={(ev) => patch({ olt: ev.target.value })}
              >
                <option value="">Selecione…</option>
                {OLT_OPTIONS.map((o) => (
                  <option key={o.name} value={oltLabel(o)}>
                    {oltLabel(o)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelCls}>Rua</span>
              <input
                className={inputCls}
                value={e.streetAddress}
                onChange={(ev) =>
                  patch({ streetAddress: maiusc(ev.target.value) })
                }
              />
            </label>
            <label className="block">
              <span className={labelCls}>Referência</span>
              <input
                className={inputCls}
                value={e.referencePoint}
                onChange={(ev) =>
                  patch({ referencePoint: maiusc(ev.target.value) })
                }
              />
            </label>
          </div>

          {/* Fabricante + localização PON */}
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <span className={labelCls}>Fabricante</span>
              <div className="flex gap-1.5">
                {(["Huawei", "Fiberhome"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => patch({ oltVendor: v })}
                    className={`px-3 py-1.5 font-display text-[12px] font-bold ${
                      e.oltVendor === v
                        ? "bg-pine text-paper"
                        : "border border-rule bg-panel text-ink2 hover:text-ink"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            {e.oltVendor === "Huawei" && (
              <Mini
                label="FRAME"
                value={e.frame}
                onChange={(v) => patch({ frame: v })}
              />
            )}
            {e.oltVendor && (
              <>
                <Mini
                  label="SLOT"
                  value={e.slot}
                  onChange={(v) => patch({ slot: v })}
                />
                <Mini
                  label="PON"
                  value={e.pon}
                  onChange={(v) => patch({ pon: v })}
                />
              </>
            )}
          </div>

          {/* Abas */}
          <div className="flex gap-1.5">
            {tab("conectorizada", "Conectorizada")}
            {tab("fusionada", "Fusão de fibras")}
          </div>

          {e.modo === "conectorizada" ? (
            <div className="space-y-3 border border-rule bg-panel p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-1.5">
                  {([8, 16] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQtd(q)}
                      className={`px-3 py-1 font-display text-[12px] font-bold ${
                        e.qtdPortas === q
                          ? "bg-ink text-paper"
                          : "border border-rule text-ink2 hover:text-ink"
                      }`}
                    >
                      {q} portas
                    </button>
                  ))}
                </div>
                <Legenda />
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {e.portas.map((p, i) => {
                  const cor = corStatus(p.nome, p.cancelado, p.semCodigo);
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-1.5 border px-1.5 py-1 ${CELULA[cor]}`}
                    >
                      <button
                        type="button"
                        onClick={() => ciclarPorta(i)}
                        title="Clique para mudar o estado (OK → Validar → Sem código)"
                        className={`h-6 w-6 shrink-0 font-display text-[12px] font-bold ${BADGE[cor]}`}
                      >
                        {i + 1}
                      </button>
                      <input
                        className="w-full bg-transparent px-1 py-0.5 text-[13px] text-ink outline-none placeholder:text-ink2/60"
                        value={p.nome}
                        onChange={(ev) =>
                          setPorta(i, { nome: maiusc(ev.target.value) })
                        }
                        placeholder={`Porta ${i + 1}`}
                      />
                    </div>
                  );
                })}
              </div>

              <label className="block">
                <span className={labelCls}>Fora na PON</span>
                <textarea
                  className={`${inputCls} h-14 resize-none`}
                  value={e.foraPon}
                  onChange={(ev) => patch({ foraPon: maiusc(ev.target.value) })}
                  placeholder="Clientes fora da PON"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-3 border border-rule bg-panel p-3">
              <div>
                <span className={labelCls}>
                  Clique na cor para adicionar a fibra (máx. 2 por cor)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FIBRA_CORES.map((c) => {
                    const cheio =
                      e.fibras.filter((f) => f.cor === c).length >= 2;
                    return (
                      <button
                        key={c}
                        type="button"
                        disabled={cheio}
                        onClick={() => addFibra(c)}
                        title={c}
                        className={`flex items-center gap-1 border px-2 py-1 text-[12px] ${
                          cheio
                            ? "cursor-not-allowed border-rule opacity-40"
                            : "border-rule hover:border-ink"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-sm border border-black/20"
                          style={{ background: CORES_HEX[c] }}
                        />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {e.fibras.length > 0 && (
                <div className="space-y-1.5">
                  {e.fibras.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 border border-rule bg-paper px-1.5 py-1"
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-sm border border-black/20"
                        style={{ background: CORES_HEX[f.cor] }}
                        title={f.cor}
                      />
                      <span className="w-16 shrink-0 font-display text-[12px] font-bold">
                        {f.cor}
                      </span>
                      <input
                        className="w-full bg-transparent px-1 py-0.5 text-[13px] text-ink outline-none placeholder:text-ink2/60"
                        value={f.nome}
                        onChange={(ev) =>
                          setFibra(i, { nome: maiusc(ev.target.value) })
                        }
                        placeholder="Cliente"
                      />
                      <StatusChip
                        cancelado={f.cancelado}
                        semCodigo={f.semCodigo}
                        onClick={() => ciclarFibra(i)}
                      />
                      <button
                        type="button"
                        onClick={() => removeFibra(i)}
                        className="shrink-0 px-1 font-display text-[12px] font-bold text-coral"
                        title="Remover"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={gerar}
            className="bg-pine px-5 py-2 font-display text-[14px] font-bold text-paper hover:bg-pine-d"
          >
            Gerar verificação
          </button>
        </div>

        {/* Resultado */}
        <aside className="md:sticky md:top-4 md:self-start">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-[14px] font-extrabold">
              Resultado
            </h3>
            {saida && (
              <button
                onClick={copiar}
                className="border border-ink px-3 py-1 font-display text-[12px] font-bold hover:bg-ink hover:text-paper"
              >
                {copiado ? "Copiado ✓" : "Copiar"}
              </button>
            )}
          </div>
          {saida ? (
            <pre className="whitespace-pre-wrap border-2 border-ink bg-board2 p-4 font-sans text-[13px] leading-relaxed text-boardink">
              {saida}
            </pre>
          ) : (
            <div className="border border-dashed border-rule bg-panel p-4 text-[13px] text-ink2">
              Monte a CTO e clique em <b>Gerar verificação</b>.
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function Mini({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <input
        className="w-20 border border-rule bg-panel px-2 py-1.5 text-[13px] text-ink outline-none focus:border-pine"
        value={value}
        onChange={(ev) => onChange(ev.target.value)}
      />
    </label>
  );
}

function StatusChip({
  cancelado,
  semCodigo,
  onClick,
}: {
  cancelado: boolean;
  semCodigo: boolean;
  onClick: () => void;
}) {
  const cor = semCodigo ? "coral" : cancelado ? "amber" : "livre";
  const txt = semCodigo ? "S/ cód" : cancelado ? "Validar" : "OK";
  return (
    <button
      type="button"
      onClick={onClick}
      title="OK → Validar → Sem código"
      className={`shrink-0 px-2 py-0.5 font-display text-[11px] font-bold ${BADGE[cor]}`}
    >
      {txt}
    </button>
  );
}

function Legenda() {
  const item = (cls: string, txt: string) => (
    <span className="flex items-center gap-1 text-[11px] text-ink2">
      <span className={`h-2.5 w-2.5 ${cls}`} />
      {txt}
    </span>
  );
  return (
    <div className="flex flex-wrap gap-2.5">
      {item("bg-pine", "cliente")}
      {item("bg-rule", "livre")}
      {item("bg-amber", "validar")}
      {item("bg-coral", "s/ código")}
    </div>
  );
}
