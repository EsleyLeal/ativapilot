import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";
import { Gauge } from "../components/Gauge";
import { useDashboard } from "../lib/api";

const PINE = "#0b6b55";
const PIE_CORES = ["#0b6b55", "#d99a00", "#4f7a6f", "#d9462c"];

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3.5 border-b border-rule pb-2 font-display text-[15px] font-extrabold">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export function Dashboard() {
  const { resumo, produtividade, evolucao, composicao, tempoMedio } =
    useDashboard();
  const totalComposicao = composicao.reduce((s, c) => s + c.valor, 0) || 1;

  return (
    <div className="mx-auto max-w-[1160px] px-[22px]">
      {/* Herói: medidor + manchete */}
      <div className="grid grid-cols-1 items-center gap-7 border-b border-rule py-6 md:grid-cols-[300px_1fr]">
        <Gauge value={resumo.metaDia} label="da meta do dia" />
        <div>
          <div className="font-display text-[13px] font-bold text-pine">
            Dezembro em curso
          </div>
          <h1 className="my-2.5 max-w-[30ch] font-display text-[32px] font-extrabold leading-[1.05] tracking-tight">
            {resumo.totalMes.toLocaleString("pt-BR")} serviços ativados neste
            mês
          </h1>
          <p className="max-w-[58ch] text-ink2">
            Cada ativação e cada tratativa de N1 entram aqui no momento em que
            acontecem. O gestor vê quem fez, quanto e com que rapidez — sem
            planilha paralela.
          </p>
          <div className="mt-4 flex gap-8">
            <Dado valor={`${resumo.ativacoesHoje}`} texto="ativações hoje" />
            <Dado valor={`${resumo.tempoMedioMin} min`} texto="tempo médio" />
            <Dado
              valor={`${resumo.analistasTurno}`}
              texto="analistas no turno"
            />
          </div>
        </div>
      </div>

      {/* Faixa de métricas */}
      <div className="my-6 grid grid-cols-2 border-2 border-ink md:grid-cols-4">
        <Kpi
          k={resumo.totalMes.toLocaleString("pt-BR")}
          l="Ativações no mês"
          t="no mês corrente"
        />
        <Kpi
          k={resumo.analistaMes}
          l="Analista do mês"
          t={`${resumo.analistaMesPontos} pontos`}
          borda
        />
        <Kpi
          k={`${resumo.tempoMedioMin} min`}
          l="Tempo médio"
          t="por ativação"
          borda
        />
        <Kpi
          k={`${resumo.concluidasPct}%`}
          l="Concluídas"
          t={`${resumo.pendentes} pendentes`}
          warn
          borda
        />
      </div>

      {/* Gráficos */}
      <div className="mb-8 grid grid-cols-1 gap-[22px] md:grid-cols-2">
        <Bloco titulo="Produtividade por analista">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={produtividade}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="nome"
                width={70}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#55514a", fontSize: 13 }}
              />
              <Tooltip cursor={{ fill: "#00000008" }} />
              <Bar
                dataKey="pontos"
                fill={PINE}
                radius={[0, 2, 2, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </Bloco>

        <Bloco titulo="Ativações ao longo do mês">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={evolucao}
              margin={{ left: 14, right: 16, top: 10 }}
            >
              <XAxis
                dataKey="semana"
                tickLine={false}
                axisLine={{ stroke: "#cbc6b8" }}
                tick={{ fill: "#55514a", fontSize: 12 }}
              />
              <YAxis hide />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="ativacoes"
                stroke={PINE}
                strokeWidth={3}
                dot={{ r: 3, fill: PINE }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Bloco>

        <Bloco titulo="Composição por tipo">
          <div className="flex items-center gap-5">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={composicao}
                  dataKey="valor"
                  nameKey="tipo"
                  innerRadius={42}
                  outerRadius={70}
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {composicao.map((_, i) => (
                    <Cell key={i} fill={PIE_CORES[i % PIE_CORES.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <ul className="space-y-2 text-[13px] text-ink2">
              {composicao.map((c, i) => (
                <li key={c.tipo} className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5"
                    style={{ background: PIE_CORES[i % PIE_CORES.length] }}
                  />
                  {c.tipo} · {Math.round((c.valor / totalComposicao) * 100)}%
                </li>
              ))}
            </ul>
          </div>
        </Bloco>

        <Bloco titulo="Tempo médio por tipo">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={tempoMedio}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="tipo"
                width={70}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#55514a", fontSize: 13 }}
              />
              <Tooltip />
              <Bar
                dataKey="min"
                radius={[0, 2, 2, 0]}
                isAnimationActive={false}
              >
                {tempoMedio.map((t, i) => (
                  <Cell key={i} fill={t.min >= 18 ? "#d99a00" : PINE} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Bloco>
      </div>

      <div className="border-t border-rule py-3.5 pb-8 text-xs text-ink2">
        Sem banco configurado, o painel mostra dados de demonstração (fictícios,
        regiões neutras). Com o backend ligado ao Neon, os números são reais.
      </div>
    </div>
  );
}

function Dado({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div>
      <span className="font-display text-[26px] font-black">{valor}</span>
      <small className="block text-xs text-ink2">{texto}</small>
    </div>
  );
}

function Kpi({
  k,
  l,
  t,
  warn,
  borda,
}: {
  k: string;
  l: string;
  t: string;
  warn?: boolean;
  borda?: boolean;
}) {
  return (
    <div className={`px-[18px] py-4 ${borda ? "border-l border-rule" : ""}`}>
      <div className="font-display text-3xl font-black leading-none">{k}</div>
      <div className="mt-1.5 text-[12.5px] text-ink2">{l}</div>
      <div
        className={`mt-1 text-xs font-semibold ${warn ? "text-coral" : "text-pine"}`}
      >
        {t}
      </div>
    </div>
  );
}
