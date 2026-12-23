import type { ApiRequest, ApiResponse } from "../lib/http";
import { sql } from "../lib/db";

// GET /api/dashboard — agrega os números do painel e do placar a partir do banco.
// Sem banco configurado, responde 503 e o frontend usa os dados de demonstração.
//
// Nota: as expressões CASE abaixo são texto SQL fixo (sem entrada do usuário),
// escritas direto no template. Nada aqui é interpolado via ${}, que no driver do
// Neon viraria parâmetro ligado — não SQL.
export default async function handler(_req: ApiRequest, res: ApiResponse) {
  if (!sql) {
    return res
      .status(503)
      .json({ erro: "Banco não configurado (defina DATABASE_URL)." });
  }

  try {
    const [tot] = await sql`
      select count(*)::int c from ativacao
      where status='concluida'
        and date_trunc('month',data_ativacao)=date_trunc('month',current_date)`;

    const [hoje] = await sql`
      select count(*)::int c from ativacao where data_ativacao=current_date`;

    const [tmed] = await sql`
      select coalesce(round(avg(duracao_min)),0)::int c from ativacao
      where duracao_min is not null
        and date_trunc('month',data_ativacao)=date_trunc('month',current_date)`;

    const [cp] = await sql`
      select count(*) filter (where concluida_logica)::int concl,
             count(*) filter (where not concluida_logica)::int pend,
             count(*)::int tot
      from ativacao
      where date_trunc('month',data_ativacao)=date_trunc('month',current_date)`;

    const [turno] = await sql`
      select count(distinct analista_id)::int c from ativacao where data_ativacao=current_date`;

    const [meta] = await sql`
      select coalesce(sum(meta_mensal),0)/22.0 md from analista where ativo`;

    const porAnalista = await sql`
      select a.nome, a.meta_mensal,
             coalesce(am.c,0)::int ativ, coalesce(tm.c,0)::int trat, coalesce(ah.c,0)::int hoje
      from analista a
      left join (select analista_id, count(*) c from ativacao
                 where date_trunc('month',data_ativacao)=date_trunc('month',current_date)
                 group by 1) am on am.analista_id=a.id
      left join (select analista_id, count(*) c from tratativa
                 where date_trunc('month',data)=date_trunc('month',current_date)
                 group by 1) tm on tm.analista_id=a.id
      left join (select analista_id, count(*) c from ativacao
                 where data_ativacao=current_date group by 1) ah on ah.analista_id=a.id
      where a.ativo and a.papel='analista'
      order by (coalesce(am.c,0)+coalesce(tm.c,0)) desc`;

    const evolucaoRows = await sql`
      select 'Sem '||ceil(extract(day from data_ativacao)/7.0)::int semana, count(*)::int ativacoes
      from ativacao
      where date_trunc('month',data_ativacao)=date_trunc('month',current_date)
      group by 1 order by 1`;

    const composicaoRows = await sql`
      select tipo, valor from (
        select case
          when tipo in ('internet_residencial','internet_soho') then 'Internet'
          when tipo='telefonia' then 'Telefonia'
          when tipo='migracao' then 'Migração'
          when tipo='ip_fixo' then 'IP fixo'
          else 'Serviços' end tipo,
          count(*)::int valor
        from ativacao
        where date_trunc('month',data_ativacao)=date_trunc('month',current_date)
        group by 1
        union all
        select 'Tratativas' tipo, count(*)::int valor from tratativa
        where date_trunc('month',data)=date_trunc('month',current_date)
      ) q where valor>0 order by valor desc`;

    const tempoRows = await sql`
      select case
          when tipo in ('internet_residencial','internet_soho') then 'Internet'
          when tipo='telefonia' then 'Telefonia'
          when tipo='migracao' then 'Migração'
          when tipo='ip_fixo' then 'IP fixo'
          else 'Serviços' end tipo,
        coalesce(round(avg(duracao_min)),0)::int min
      from ativacao
      where duracao_min is not null
        and date_trunc('month',data_ativacao)=date_trunc('month',current_date)
      group by 1 order by min desc`;

    const iniciais = (nome: string) =>
      nome
        .split(/\s+/)
        .map((p: string) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const produtividade = porAnalista.map((r: any) => ({
      nome: r.nome,
      pontos: r.ativ + r.trat,
    }));

    const placar = porAnalista.slice(0, 6).map((r: any, i: number) => ({
      pos: i + 1,
      nome: r.nome,
      iniciais: iniciais(r.nome),
      pontos: r.ativ + r.trat,
      meta: r.meta_mensal,
      hoje: r.hoje,
      lider: i === 0,
      metaBatida: r.ativ + r.trat >= r.meta_mensal,
    }));

    const md = Number(meta?.md) || 0;
    const primeiro: any = porAnalista[0];

    const resumo = {
      totalMes: tot.c,
      metaDia: md > 0 ? Math.min(1, hoje.c / md) : 0,
      ativacoesHoje: hoje.c,
      tempoMedioMin: tmed.c,
      analistasTurno: turno.c,
      concluidasPct: cp.tot ? Math.round((cp.concl / cp.tot) * 100) : 0,
      pendentes: cp.pend,
      analistaMes: primeiro ? primeiro.nome : "—",
      analistaMesPontos: primeiro ? primeiro.ativ + primeiro.trat : 0,
    };

    return res.status(200).json({
      resumo,
      produtividade,
      evolucao: evolucaoRows,
      composicao: composicaoRows,
      tempoMedio: tempoRows,
      placar,
    });
  } catch {
    return res.status(503).json({ erro: "Falha ao consultar o banco." });
  }
}
