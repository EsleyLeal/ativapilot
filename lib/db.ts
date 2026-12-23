import { neon } from "@neondatabase/serverless";

// Cliente Postgres (Neon) usado SÓ pelo backend (/api), nunca pelo navegador.
// A string de conexão vem de variável de ambiente; nunca fica no código.
const url = process.env.DATABASE_URL;

export const sql = url ? neon(url) : null;

export function requireSql() {
  if (!sql) {
    throw new Error("DATABASE_URL não configurada. Veja .env.example.");
  }
  return sql;
}
