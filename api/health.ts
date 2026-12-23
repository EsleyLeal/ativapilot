import type { ApiRequest, ApiResponse } from "../lib/http";
import { sql } from "../lib/db";

// GET /api/health — diz se o app está de pé e se o banco respondeu.
export default async function handler(_req: ApiRequest, res: ApiResponse) {
  let banco = "não configurado";
  try {
    if (sql) {
      await sql`select 1`;
      banco = "ok";
    }
  } catch {
    banco = "erro";
  }
  res.status(200).json({ app: "ok", banco });
}
