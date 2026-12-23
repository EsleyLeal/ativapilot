import type { ApiRequest, ApiResponse } from "../lib/http";
import { requireSql } from "../lib/db";

// /api/ativacoes — GET lista as últimas; POST registra uma nova.
// Esqueleto: a validação de entrada e a autenticação entram antes de ir para produção.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const sql = requireSql();

  if (req.method === "GET") {
    const linhas = await sql`
      select id, cliente, tipo, concluida_logica, criada_em
      from ativacao
      order by criada_em desc
      limit 50
    `;
    return res.status(200).json(linhas);
  }

  if (req.method === "POST") {
    const b = (req.body ?? {}) as Record<string, unknown>;
    // TODO: validar cada campo no backend antes de gravar (nunca confiar no front).
    const linhas = await sql`
      insert into ativacao (analista_id, cliente, tecnico, data_ativacao, regiao_id, tipo, duracao_min, obs, concluida_logica)
      values (${b.analistaId}, ${b.cliente}, ${b.tecnico}, ${b.dataAtivacao}, ${b.regiaoId}, ${b.tipo}, ${b.duracaoMin}, ${b.obs}, ${b.concluidaLogica ?? false})
      returning id
    `;
    return res.status(201).json(linhas[0]);
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ erro: "Método não permitido" });
}
