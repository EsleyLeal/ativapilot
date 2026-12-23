// Tipos mínimos para as funções serverless, sem depender de @vercel/node
// (que arrastava dependências com CVEs). Em produção a Vercel injeta objetos
// compatíveis com estes.
export interface ApiRequest {
  method?: string;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}
