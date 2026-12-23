import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { postAtivacao } from "../lib/api";
import {
  SERVICOS,
  gerarPppoe,
  variarPppoe,
  extrairSinal,
  type Campo,
  type Dados,
} from "../lib/provisionamento";
import { CtoVerificacao } from "../components/CtoVerificacao";
import { ConsultaMac } from "../components/ConsultaMac";

const inputCls =
  "w-full border border-rule bg-panel px-3 py-2 text-[14px] text-ink outline-none focus:border-pine";
const labelCls = "mb-1 block font-display text-[13px] font-bold";

export function Gerar() {
  const [servicoId, setServicoId] = useState(SERVICOS[0].id);
  const [d, setD] = useState<Dados>({});
  const [saida, setSaida] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  const servico = SERVICOS.find((s) => s.id === servicoId) ?? SERVICOS[0];
  const campos = servico.campos.filter((c) => !c.mostrarSe || c.mostrarSe(d));
  const temPppoe = servico.campos.some((c) => c.key === "pppoe");

  // PPPoE automático: padrão "primeiro.segundo␣␣senha" a partir de Cliente + Patrimônio.
  // Só depende de client/patrimony — editar o PPPoE à mão (ou gerar variação) não é desfeito.
  useEffect(() => {
    if (!temPppoe) return;
    if (d.client && d.patrimony) {
      setD((prev) => ({
        ...prev,
        pppoe: gerarPppoe(prev.client ?? "", prev.patrimony ?? ""),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.client, d.patrimony, servicoId]);

  function trocarServico(id: string) {
    setServicoId(id);
    setD({});
    setSaida(null);
    setMsg(null);
    setErro(null);
  }

  function set(key: string, valor: string) {
    setD((p) => ({ ...p, [key]: valor }));
  }

  function variarPppoeColisao() {
    setD((p) => ({ ...p, pppoe: variarPppoe(p.pppoe ?? "") }));
  }

  async function gerar(e: FormEvent) {
    e.preventDefault();
    const faltando = campos.filter((c) => c.obrig && !(d[c.key] ?? "").trim());
    if (faltando.length) {
      setErro(
        `Preencha os campos obrigatórios (*): ${faltando.map((c) => c.label).join(", ")}.`,
      );
      setSaida(null);
      setMsg(null);
      return;
    }
    setErro(null);
    setSaida(servico.gerar(d));
    setCopiado(false);

    const ok = await postAtivacao({
      cliente: servico.tituloRegistro(d) || "—",
      tecnico: d.technician || undefined,
      dataAtivacao: new Date().toISOString().slice(0, 10),
      tipo: servico.tipoAtivacao,
      regiao: "",
      obs: [servico.label, d.olt && `OLT ${d.olt}`, d.cto && `CTO ${d.cto}`]
        .filter(Boolean)
        .join(" · "),
    });
    setMsg(
      ok
        ? "Provisionamento gerado e ativação registrada no painel."
        : "Provisionamento gerado (demo: sem backend, o painel não foi atualizado).",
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

  return (
    <div className="mx-auto max-w-[1160px] px-[22px] pb-10">
      <div className="flex flex-wrap items-baseline gap-3 pb-1 pt-4">
        <h2 className="font-display text-2xl font-black tracking-tight">
          Ativar
        </h2>
        <span className="text-[13px] text-ink2">
          gere o provisionamento e registre a ativação no mesmo passo
        </span>
      </div>

      <div className="mb-5 border-b border-rule pb-4">
        <label className={labelCls}>Tipo de serviço</label>
        <select
          className={`${inputCls} max-w-md`}
          value={servicoId}
          onChange={(e) => trocarServico(e.target.value)}
        >
          {SERVICOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {servico.custom ? (
        servico.id === "mac-lookup" ? (
          <ConsultaMac />
        ) : (
          <CtoVerificacao servico={servico} />
        )
      ) : (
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

          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_360px]">
            {/* Formulário */}
            <form
              onSubmit={gerar}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              {campos.map((c) => (
                <CampoInput
                  key={c.key}
                  campo={c}
                  valor={d[c.key] ?? ""}
                  onChange={(v) => set(c.key, v)}
                  rodape={
                    c.key === "pppoe" && (d.pppoe ?? "").trim() ? (
                      <button
                        type="button"
                        onClick={variarPppoeColisao}
                        className="mt-1 font-display text-[12px] font-bold text-amber hover:text-amber-d"
                      >
                        PPPoE já existe? Gerar variação do usuário
                      </button>
                    ) : undefined
                  }
                />
              ))}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="bg-pine px-5 py-2.5 font-display text-[14px] font-bold text-paper hover:bg-pine-d"
                >
                  Gerar provisionamento
                </button>
              </div>
            </form>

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
                  Preencha os campos e clique em <b>Gerar provisionamento</b>. O
                  texto pronto para copiar aparece aqui.
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

function CampoInput({
  campo,
  valor,
  onChange,
  rodape,
}: {
  campo: Campo;
  valor: string;
  onChange: (v: string) => void;
  rodape?: ReactNode;
}) {
  const dica = campo.dica ? campo.dica(valor) : null;
  const span = campo.tipo === "textarea" ? "sm:col-span-2" : "";

  function aplicar(raw: string): string {
    if (campo.normalizar === "maiusc") return raw.toUpperCase();
    if (campo.normalizar === "sinal")
      return /[a-zA-Z]/.test(raw) ? extrairSinal(raw) : raw;
    return raw;
  }

  return (
    <label className={`block ${span}`}>
      <span className={labelCls}>
        {campo.label}
        {campo.obrig && <span className="text-coral"> *</span>}
      </span>
      {campo.tipo === "select" ? (
        <select
          className={inputCls}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Selecione…</option>
          {campo.opcoes?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : campo.tipo === "textarea" ? (
        <textarea
          className={`${inputCls} h-24 resize-none`}
          value={valor}
          onChange={(e) => onChange(aplicar(e.target.value))}
          placeholder={campo.placeholder}
        />
      ) : (
        <input
          type={campo.tipo === "date" ? "date" : "text"}
          className={inputCls}
          value={valor}
          onChange={(e) => onChange(aplicar(e.target.value))}
          placeholder={campo.placeholder}
        />
      )}
      {rodape}
      {dica && (
        <span
          className={`mt-1 block text-[12px] ${dica.ok ? "text-pine" : "text-coral"}`}
        >
          {dica.texto}
        </span>
      )}
    </label>
  );
}
