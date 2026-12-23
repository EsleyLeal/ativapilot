import { useEffect, useState } from "react";
import {
  composicao,
  evolucao,
  placar,
  produtividade,
  resumo,
  tempoMedio,
  type LinhaPlacar,
} from "./mockData";

export interface DashboardData {
  resumo: typeof resumo;
  produtividade: { nome: string; pontos: number }[];
  evolucao: { semana: string; ativacoes: number }[];
  composicao: { tipo: string; valor: number }[];
  tempoMedio: { tipo: string; min: number }[];
  placar: LinhaPlacar[];
}

// Dados de demonstração (fictícios). Usados quando não há backend/banco configurado,
// para o portfólio funcionar sem depender do Neon.
export const mockDashboard: DashboardData = {
  resumo,
  produtividade,
  evolucao,
  composicao,
  tempoMedio,
  placar,
};

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Entrega os dados do painel. Começa com os dados de demonstração (para o primeiro
 * render nunca ficar vazio) e, se o backend responder, troca pelos dados reais.
 */
export function useDashboard(): DashboardData {
  const [data, setData] = useState<DashboardData>(mockDashboard);
  useEffect(() => {
    getJson<DashboardData>("/api/dashboard").then((d) => {
      if (d) setData(d);
    });
  }, []);
  return data;
}

export interface NovaAtivacao {
  cliente: string;
  tecnico?: string;
  dataAtivacao: string;
  tipo: string;
  regiao: string;
  macOnu?: string;
  ctoPorta?: string;
  obs?: string;
}

export interface NovaTratativa {
  clienteChamado: string;
  data: string;
  tipo: string;
  obs?: string;
}

async function post(url: string, body: unknown): Promise<boolean> {
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export const postAtivacao = (d: NovaAtivacao) => post("/api/ativacoes", d);
export const postTratativa = (d: NovaTratativa) => post("/api/tratativas", d);
