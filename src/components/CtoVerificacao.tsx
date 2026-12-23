import { useState } from "react";
import { postAtivacao } from "../lib/api";
import {
  OLT_OPTIONS,
  FIBRA_CORES,
  gerarCto,
  ctoEstadoInicial,
  type CtoEstado,
  type FibraCto,
  type Servico,
} from "../lib/provisionamento";

const inputCls =
  "w-full border border-rule bg-panel px-3 py-2 text-[14px] text-ink outline-none focus:border-pine";
const labelCls = "mb-1 block font-display text-[13px] font-bold";
const maiusc = (s: string) => s.toUpperCase();

const oltLabel = (o: (typeof OLT_OPTIONS)[number]) =>
  `${o.name} (${o.vendor}${o.type ? " · " + o.type : ""})`;

export function CtoVerificacao({ servico }: { servico: Servico }) {
  const [e, setE] = useState<CtoEstado>(ctoEstadoInicial);
  const [nova, setNova] = useState<FibraCto>({
    cor: "",
    nome: "",
    cancelado: false,
    semCodigo: false,
  });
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

  function setPorta(i: number, p: Partial<CtoEstado["portas"][number]>) {
    setE((prev) => ({
      ...prev,
      portas: prev.portas.map((x, idx) => (idx === i ? { ...x, ...p } : x)),
    }));
  }

  function addFibra() {
    if (!nova.cor) return;
    if (!nova.nome.trim() && !nova.cancelado && !nova.semCodigo) return;
    if (e.fibras.filter((f) => f.cor === nova.cor).length >= 2) return;
    setE((prev) => ({ ...prev, fibras: [...prev.fibras, nova] }));
    setNova({ cor: "", nome: "", cancelado: false, semCodigo: false });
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
      className={`px-4 py-2 font-display text-[13px] font-bold ${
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
          className={`mb-5 border-l-4 px-4 py-3 text-[14px] ${
            erro
              ? "border-coral bg-coral/10 text-coral"
              : "border-pine bg-pine/10 text-pine-d"
          }`}
        >
          {erro ?? msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Cabeçalho */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                placeholder="Ex.: Téc. 07"
              />
            </label>
            <label className="block">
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
              <span className={labelCls}>
                CTO<span className="text-coral"> *</span>
              </span>
              <input
                className={inputCls}
                value={e.cto}
                onChange={(ev) => patch({ cto: maiusc(ev.target.value) })}
                placeholder="Ex.: CTO-07"
              />
            </label>
            <label className="block">
              <span className={labelCls}>Ponto de referência</span>
              <input
                className={inputCls}
                value={e.referencePoint}
                onChange={(ev) =>
                  patch({ referencePoint: maiusc(ev.target.value) })
                }
              />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelCls}>Rua</span>
              <input
                className={inputCls}
                value={e.streetAddress}
                onChange={(ev) =>
                  patch({ streetAddress: maiusc(ev.target.value) })
                }
              />
            </label>
          </div>

          {/* Fabricante da OLT */}
          <div>
            <span className={labelCls}>Fabricante da OLT</span>
            <div className="flex gap-2">
              {(["Huawei", "Fiberhome"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => patch({ oltVendor: v })}
                  className={`px-4 py-2 font-display text-[13px] font-bold ${
                    e.oltVendor === v
                      ? "bg-pine text-paper"
                      : "border border-rule bg-panel text-ink2 hover:text-ink"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            {e.oltVendor && (
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {e.oltVendor === "Huawei" && (
                  <label className="block">
                    <span className={labelCls}>FRAME</span>
                    <input
                      className={inputCls}
                      value={e.frame}
                      onChange={(ev) => patch({ frame: ev.target.value })}
                    />
                  </label>
                )}
                <label className="block">
                  <span className={labelCls}>SLOT</span>
                  <input
                    className={inputCls}
                    value={e.slot}
                    onChange={(ev) => patch({ slot: ev.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelCls}>PON</span>
                  <input
                    className={inputCls}
                    value={e.pon}
                    onChange={(ev) => patch({ pon: ev.target.value })}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Abas conectorizada / fusionada */}
          <div>
            <div className="mb-3 flex gap-2">
              {tab("conectorizada", "Conectorizada")}
              {tab("fusionada", "Fusão de fibras")}
            </div>

            {e.modo === "conectorizada" ? (
              <div className="space-y-3 border border-rule bg-panel p-4">
                <div>
                  <span className={labelCls}>Quantidade de portas</span>
                  <div className="flex gap-2">
                    {([8, 16] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQtd(q)}
                        className={`px-4 py-1.5 font-display text-[13px] font-bold ${
                          e.qtdPortas === q
                            ? "bg-ink text-paper"
                            : "border border-rule text-ink2 hover:text-ink"
                        }`}
                      >
                        {q} portas
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  {e.portas.map((p, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-6 text-right font-display text-[13px] font-bold text-ink2">
                        {i + 1}
                      </span>
                      <input
                        className={`${inputCls} flex-1`}
                        value={p.nome}
                        onChange={(ev) =>
                          setPorta(i, { nome: maiusc(ev.target.value) })
                        }
                        placeholder={`Cliente na porta ${i + 1}`}
                      />
                      <Check
                        label="Cancelado"
                        checked={p.cancelado}
                        onChange={(v) => setPorta(i, { cancelado: v })}
                      />
                      <Check
                        label="SC"
                        checked={p.semCodigo}
                        onChange={(v) => setPorta(i, { semCodigo: v })}
                      />
                    </div>
                  ))}
                </div>
                <label className="block">
                  <span className={labelCls}>Fora na PON</span>
                  <textarea
                    className={`${inputCls} h-16 resize-none`}
                    value={e.foraPon}
                    onChange={(ev) =>
                      patch({ foraPon: maiusc(ev.target.value) })
                    }
                    placeholder="Clientes fora da PON"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-3 border border-rule bg-panel p-4">
                {e.fibras.length > 0 && (
                  <ul className="space-y-1.5">
                    {e.fibras.map((f, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between border border-rule bg-paper px-3 py-1.5 text-[13px]"
                      >
                        <span>
                          <b>{f.cor}</b>
                          {f.nome && ` – ${f.nome}`}
                          {f.cancelado && " · validar"}
                          {f.semCodigo && " · SC"}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFibra(i)}
                          className="font-display text-[12px] font-bold text-coral"
                        >
                          remover
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelCls}>Cor da fibra</span>
                    <select
                      className={inputCls}
                      value={nova.cor}
                      onChange={(ev) =>
                        setNova((n) => ({ ...n, cor: ev.target.value }))
                      }
                    >
                      <option value="">Selecione a cor…</option>
                      {FIBRA_CORES.map((c) => (
                        <option
                          key={c}
                          value={c}
                          disabled={
                            e.fibras.filter((f) => f.cor === c).length >= 2
                          }
                        >
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={labelCls}>Cliente</span>
                    <input
                      className={inputCls}
                      value={nova.nome}
                      onChange={(ev) =>
                        setNova((n) => ({
                          ...n,
                          nome: maiusc(ev.target.value),
                        }))
                      }
                      placeholder="Nome do cliente"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-4">
                  <Check
                    label="Cancelado"
                    checked={nova.cancelado}
                    onChange={(v) => setNova((n) => ({ ...n, cancelado: v }))}
                  />
                  <Check
                    label="SC"
                    checked={nova.semCodigo}
                    onChange={(v) => setNova((n) => ({ ...n, semCodigo: v }))}
                  />
                  <button
                    type="button"
                    onClick={addFibra}
                    className="ml-auto border border-ink px-4 py-1.5 font-display text-[13px] font-bold hover:bg-ink hover:text-paper"
                  >
                    Adicionar fibra
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={gerar}
            className="bg-pine px-5 py-2.5 font-display text-[14px] font-bold text-paper hover:bg-pine-d"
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
            <pre className="whitespace-pre-wrap border-2 border-ink bg-board p-4 font-sans text-[13px] leading-relaxed text-boardink">
              {saida}
            </pre>
          ) : (
            <div className="border border-dashed border-rule bg-panel p-4 text-[13px] text-ink2">
              Preencha a CTO e clique em <b>Gerar verificação</b>.
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-1 text-[12px] text-ink2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(ev) => onChange(ev.target.checked)}
        className="accent-pine"
      />
      {label}
    </label>
  );
}
