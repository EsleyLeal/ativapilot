// Dados fictícios/neutros só para o dev do painel. Nenhum dado real.
// Em produção, estes números vêm do backend (/api), que lê o Neon.

export const resumo = {
  totalMes: 1284,
  metaDia: 0.86,
  ativacoesHoje: 61,
  tempoMedioMin: 12,
  analistasTurno: 5,
  concluidasPct: 96,
  pendentes: 51,
  analistaMes: "Ana R.",
  analistaMesPontos: 320,
};

export const produtividade = [
  { nome: "Ana R.", pontos: 320 },
  { nome: "Bruno L.", pontos: 290 },
  { nome: "Carla M.", pontos: 250 },
  { nome: "Diego S.", pontos: 180 },
  { nome: "Ela F.", pontos: 144 },
];

export const evolucao = [
  { semana: "Sem 1", ativacoes: 210 },
  { semana: "Sem 2", ativacoes: 280 },
  { semana: "Sem 3", ativacoes: 258 },
  { semana: "Sem 4", ativacoes: 340 },
];

export const composicao = [
  { tipo: "Internet", valor: 38 },
  { tipo: "Telefonia", valor: 24 },
  { tipo: "Migração", valor: 18 },
  { tipo: "Tratativas", valor: 20 },
];

export const tempoMedio = [
  { tipo: "Internet", min: 9, acima: false },
  { tipo: "Telefonia", min: 13, acima: false },
  { tipo: "Migração", min: 19, acima: true },
  { tipo: "IP Fixo", min: 15, acima: false },
];

export interface LinhaPlacar {
  pos: number;
  nome: string;
  iniciais: string;
  pontos: number;
  meta: number;
  hoje: number;
  lider?: boolean;
  metaBatida?: boolean;
}

export const placar: LinhaPlacar[] = [
  {
    pos: 1,
    nome: "Ana R.",
    iniciais: "AR",
    pontos: 320,
    meta: 300,
    hoje: 62,
    lider: true,
    metaBatida: true,
  },
  {
    pos: 2,
    nome: "Bruno L.",
    iniciais: "BL",
    pontos: 290,
    meta: 300,
    hoje: 58,
  },
  {
    pos: 3,
    nome: "Carla M.",
    iniciais: "CM",
    pontos: 250,
    meta: 300,
    hoje: 49,
  },
  {
    pos: 4,
    nome: "Diego S.",
    iniciais: "DS",
    pontos: 180,
    meta: 300,
    hoje: 33,
  },
  { pos: 5, nome: "Ela F.", iniciais: "EF", pontos: 144, meta: 300, hoje: 27 },
];
