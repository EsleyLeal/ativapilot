import type { ApiRequest, ApiResponse } from "../lib/http";
import { requireSql } from "../lib/db";

// /api/ativacoes — GET lista as últimas; POST registra uma nova.
//
// Esqueleto: ainda SEM autenticação. Até existir login, a ativação é atribuída
// ao primeiro analista ativo (placeholder). A validação de entrada forte também
// é um próximo passo — não confiar no front.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const sql = requireSql();

  if (req.method === "GET") {
    const linhas = await sql`
      select id, cliente, tipo, concluida_logica, criada_em
      from ativacao
      order by criada_em desc
      limit 50`;
    return res.status(200).json(linhas);
  }

  if (req.method === "POST") {
    const b = (req.body ?? {}) as Record<string, unknown>;
    if (!b.cliente || !b.dataAtivacao || !b.tipo) {
      return res
        .status(400)
        .json({ erro: "cliente, dataAtivacao e tipo são obrigatórios." });
    }
    const linhas = await sql`
      insert into ativacao
        (analista_id, cliente, tecnico, data_ativacao, regiao_id, tipo, mac_onu, cto_porta, obs, concluida_logica, status)
      values (
        (select id from analista where ativo and papel='analista' order by nome limit 1),
        ${b.cliente}, ${b.tecnico ?? null}, ${b.dataAtivacao},
        (select id from regiao where nome=${b.regiao ?? ""} limit 1),
        ${b.tipo}, ${b.macOnu ?? null}, ${b.ctoPorta ?? null}, ${b.obs ?? null},
        true, 'concluida'
      )
      returning id`;
    return res.status(201).json(linhas[0]);
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ erro: "Método não permitido" });
}
