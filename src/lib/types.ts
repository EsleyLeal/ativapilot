// Tipos do domínio do AtivaPilot.

export type Papel = "analista" | "gestor";

export type TipoAtivacao =
  | "os"
  | "suporte_rede"
  | "internet_residencial"
  | "internet_soho"
  | "telefonia"
  | "migracao"
  | "ip_fixo";

export type StatusAtivacao = "rascunho" | "concluida" | "cancelada";

export type TipoTratativa =
  | "sem_contato_resolvido"
  | "manutencao"
  | "desautorizacao_onu"
  | "upgrade_downgrade"
  | "troca_titularidade"
  | "encaminhar_telefonia";

export interface Analista {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  fotoUrl?: string;
  metaMensal: number;
  ativo: boolean;
}

export interface Regiao {
  id: string;
  nome: string; // neutro: REGIAO-01...
  ativo: boolean;
}

export interface Ativacao {
  id: string;
  analistaId: string;
  cliente: string; // PII: só na instância privada
  tecnico?: string;
  dataAtivacao: string;
  macOnu?: string;
  ctoPorta?: string;
  regiaoId?: string;
  tipo: TipoAtivacao;
  duracaoMin?: number;
  obs?: string;
  concluidaLogica: boolean;
  status: StatusAtivacao;
  criadaEm: string;
}

export interface Tratativa {
  id: string;
  analistaId: string;
  clienteChamado: string;
  data: string;
  tipo: TipoTratativa;
  obs?: string;
  criadaEm: string;
}
