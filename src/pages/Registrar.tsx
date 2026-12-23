import { useState, type FormEvent, type ReactNode } from "react";
import type { TipoAtivacao, TipoTratativa } from "../lib/types";
import { postAtivacao, postTratativa } from "../lib/api";

const REGIOES = ["REGIAO-01", "REGIAO-02", "REGIAO-03", "REGIAO-04"];

const TIPOS_ATIVACAO: { v: TipoAtivacao; label: string }[] = [
  { v: "internet_residencial", label: "Internet residencial" },
  { v: "internet_soho", label: "Internet SOHO" },
  { v: "telefonia", label: "Telefonia" },
  { v: "migracao", label: "Migração" },
  { v: "ip_fixo", label: "IP fixo" },
  { v: "suporte_rede", label: "Suporte de rede" },
  { v: "os", label: "Ordem de serviço" },
];

const TIPOS_TRATATIVA: { v: TipoTratativa; label: string }[] = [
  { v: "sem_contato_resolvido", label: "Resolvido sem contato" },
  { v: "manutencao", label: "Enviado para manutenção" },
  { v: "desautorizacao_onu", label: "Desautorização de ONU" },
  { v: "upgrade_downgrade", label: "Upgrade / Downgrade" },
  { v: "troca_titularidade", label: "Troca de titularidade" },
  { v: "encaminhar_telefonia", label: "Encaminhar telefonia" },
];

type Aba = "ativacao" | "tratativa";

interface Registro {
  id: number;
  categoria: Aba;
  titulo: string;
  tipo: string;
  quando: string;
}

const inputCls =
  "w-full border border-rule bg-panel px-3 py-2 text-[14px] text-ink outline-none focus:border-pine";
const labelCls = "mb-1 block font-display text-[13px] font-bold";

function agora() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Field({
  label,
  obrig,
  children,
}: {
  label: string;
  obrig?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label}
        {obrig && <span className="text-coral"> *</span>}
      </span>
      {children}
    </label>
  );
}

export function Registrar() {
  const [aba, setAba] = useState<Aba>("ativacao");
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // Ativação
  const [aCliente, setACliente] = useState("");
  const [aTecnico, setATecnico] = useState("");
  const [aData, setAData] = useState("");
  const [aTipo, setATipo] = useState<TipoAtivacao | "">("");
  const [aRegiao, setARegiao] = useState("");
  const [aMac, setAMac] = useState("");
  const [aCto, setACto] = useState("");
  const [aObs, setAObs] = useState("");

  // Tratativa
  const [tCliente, setTCliente] = useState("");
  const [tData, setTData] = useState("");
  const [tTipo, setTTipo] = useState<TipoTratativa | "">("");
  const [tObs, setTObs] = useState("");

  function trocarAba(nova: Aba) {
    setAba(nova);
    setMsg(null);
    setErro(null);
  }

  async function submitAtivacao(e: FormEvent) {
    e.preventDefault();
    if (!aCliente || !aTecnico || !aData || !aTipo || !aRegiao) {
      setErro("Preencha os campos obrigatórios (*).");
      setMsg(null);
      return;
    }
    const cliente = aCliente;
    const label = TIPOS_ATIVACAO.find((t) => t.v === aTipo)?.label ?? aTipo;
    setRegistros((r) => [
      {
        id: Date.now(),
        categoria: "ativacao",
        titulo: cliente,
        tipo: label,
        quando: agora(),
      },
      ...r,
    ]);
    const ok = await postAtivacao({
      cliente,
      tecnico: aTecnico,
      dataAtivacao: aData,
      tipo: aTipo,
      regiao: aRegiao,
      macOnu: aMac || undefined,
      ctoPorta: aCto || undefined,
      obs: aObs || undefined,
    });
    setErro(null);
    setMsg(
      ok
        ? `Ativação de "${cliente}" registrada e salva no banco.`
        : `Ativação de "${cliente}" registrada (demo: sem backend, não persistiu).`,
    );
    setACliente("");
    setATecnico("");
    setAData("");
    setATipo("");
    setARegiao("");
    setAMac("");
    setACto("");
    setAObs("");
  }

  async function submitTratativa(e: FormEvent) {
    e.preventDefault();
    if (!tCliente || !tData || !tTipo) {
      setErro("Preencha os campos obrigatórios (*).");
      setMsg(null);
      return;
    }
    const cliente = tCliente;
    const label = TIPOS_TRATATIVA.find((t) => t.v === tTipo)?.label ?? tTipo;
    setRegistros((r) => [
      {
        id: Date.now(),
        categoria: "tratativa",
        titulo: cliente,
        tipo: label,
        quando: agora(),
      },
      ...r,
    ]);
    const ok = await postTratativa({
      clienteChamado: cliente,
      data: tData,
      tipo: tTipo,
      obs: tObs || undefined,
    });
    setErro(null);
    setMsg(
      ok
        ? `Tratativa de "${cliente}" registrada e salva no banco.`
        : `Tratativa de "${cliente}" registrada (demo: sem backend, não persistiu).`,
    );
    setTCliente("");
    setTData("");
    setTTipo("");
    setTObs("");
  }

  const abaBtn = (id: Aba, texto: string) => (
    <button
      onClick={() => trocarAba(id)}
      className={`px-4 py-2 font-display text-[13px] font-bold ${
        aba === id ? "bg-ink text-paper" : "text-ink"
      }`}
    >
      {texto}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1160px] px-[22px] pb-10">
      <div className="flex flex-wrap items-baseline gap-3.5 pb-1 pt-6">
        <h2 className="font-display text-2xl font-black tracking-tight">
          Registrar
        </h2>
        <span className="text-[13px] text-ink2">
          cada registro alimenta o painel e o placar em tempo real
        </span>
        <div className="ml-auto flex border-2 border-ink">
          {abaBtn("ativacao", "Ativação")}
          <div className="w-px bg-ink" />
          {abaBtn("tratativa", "Tratativa N1")}
        </div>
      </div>

      <p className="mb-5 border-b border-rule pb-4 text-[13px] text-ink2">
        Demo: os registros ficam só nesta sessão (sem persistir). Em produção, o
        envio grava via <code className="text-ink">/api</code> no banco (Neon).
      </p>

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

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_300px]">
        {/* Formulário */}
        {aba === "ativacao" ? (
          <form
            onSubmit={submitAtivacao}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Field label="Cliente" obrig>
              <input
                className={inputCls}
                value={aCliente}
                onChange={(e) => setACliente(e.target.value)}
                placeholder="Ex.: Cliente Fictício 123"
              />
            </Field>
            <Field label="Técnico" obrig>
              <input
                className={inputCls}
                value={aTecnico}
                onChange={(e) => setATecnico(e.target.value)}
                placeholder="Ex.: Téc. 07"
              />
            </Field>
            <Field label="Data da ativação" obrig>
              <input
                type="date"
                className={inputCls}
                value={aData}
                onChange={(e) => setAData(e.target.value)}
              />
            </Field>
            <Field label="Tipo de serviço" obrig>
              <select
                className={inputCls}
                value={aTipo}
                onChange={(e) => setATipo(e.target.value as TipoAtivacao)}
              >
                <option value="">Selecione…</option>
                {TIPOS_ATIVACAO.map((t) => (
                  <option key={t.v} value={t.v}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Região" obrig>
              <select
                className={inputCls}
                value={aRegiao}
                onChange={(e) => setARegiao(e.target.value)}
              >
                <option value="">Selecione…</option>
                {REGIOES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="MAC da ONU">
              <input
                className={inputCls}
                value={aMac}
                onChange={(e) => setAMac(e.target.value)}
                placeholder="opcional"
              />
            </Field>
            <Field label="CTO / Porta">
              <input
                className={inputCls}
                value={aCto}
                onChange={(e) => setACto(e.target.value)}
                placeholder="Ex.: CTO-07 / P3"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Observações">
                <textarea
                  className={`${inputCls} h-20 resize-none`}
                  value={aObs}
                  onChange={(e) => setAObs(e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="bg-pine px-5 py-2.5 font-display text-[14px] font-bold text-paper hover:bg-pine-d"
              >
                Registrar ativação
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={submitTratativa}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Field label="Cliente / Chamado" obrig>
              <input
                className={inputCls}
                value={tCliente}
                onChange={(e) => setTCliente(e.target.value)}
                placeholder="Ex.: Chamado 4567"
              />
            </Field>
            <Field label="Data" obrig>
              <input
                type="date"
                className={inputCls}
                value={tData}
                onChange={(e) => setTData(e.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Tipo de tratativa" obrig>
                <select
                  className={inputCls}
                  value={tTipo}
                  onChange={(e) => setTTipo(e.target.value as TipoTratativa)}
                >
                  <option value="">Selecione…</option>
                  {TIPOS_TRATATIVA.map((t) => (
                    <option key={t.v} value={t.v}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Observações">
                <textarea
                  className={`${inputCls} h-20 resize-none`}
                  value={tObs}
                  onChange={(e) => setTObs(e.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="bg-pine px-5 py-2.5 font-display text-[14px] font-bold text-paper hover:bg-pine-d"
              >
                Registrar tratativa
              </button>
            </div>
          </form>
        )}

        {/* Registros da sessão */}
        <aside>
          <h3 className="mb-3 border-b border-rule pb-2 font-display text-[14px] font-extrabold">
            Nesta sessão ({registros.length})
          </h3>
          {registros.length === 0 ? (
            <p className="text-[13px] text-ink2">
              Nenhum registro ainda. Preencha o formulário ao lado.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {registros.slice(0, 8).map((r) => (
                <li
                  key={r.id}
                  className="border-l-2 border-pine bg-panel px-3 py-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[13px] font-bold">
                      {r.titulo}
                    </span>
                    <span className="text-[11px] text-ink2">{r.quando}</span>
                  </div>
                  <div className="text-[12px] text-ink2">
                    {r.categoria === "ativacao" ? "Ativação" : "Tratativa"} ·{" "}
                    {r.tipo}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
