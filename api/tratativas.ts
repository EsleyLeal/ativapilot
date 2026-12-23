import type { ApiRequest, ApiResponse } from "../lib/http";
import { requireSql } from "../lib/db";

// /api/tratativas — POST registra uma tratativa de N1.
// Mesmo esqueleto do /api/ativacoes: sem auth ainda, atribui ao primeiro analista ativo.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const sql = requireSql();

  if (req.method === "POST") {
    const b = (req.body ?? {}) as Record<string, unknown>;
    if (!b.clienteChamado || !b.data || !b.tipo) {
      return res
        .status(400)
        .json({ erro: "clienteChamado, data e tipo são obrigatórios." });
    }
    const linhas = await sql`
      insert into tratativa (analista_id, cliente_chamado, data, tipo, obs)
      values (
        (select id from analista where ativo and papel='analista' order by nome limit 1),
        ${b.clienteChamado}, ${b.data}, ${b.tipo}, ${b.obs ?? null}
      )
      returning id`;
    return res.status(201).json(linhas[0]);
  }

  res.setHeader("Allow", "POST");
  return res.status(405).json({ erro: "Método não permitido" });
}
