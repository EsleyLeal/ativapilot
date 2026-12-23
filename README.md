<div align="center">

# AtivaPilot

**Ativação de serviços e produtividade para o NOC.**
O app é a fonte da verdade: cada ativação e cada tratativa de N1 vira um registro,
o gestor acompanha a produtividade por um painel e por um placar ao vivo, e exporta
quando quiser — sem planilha paralela.

[![License: MIT](https://img.shields.io/badge/License-MIT-0b6b55.svg)](LICENSE)
![React](https://img.shields.io/badge/React-18-1b1a17)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1b1a17)
![Vite](https://img.shields.io/badge/Vite-8-1b1a17)

</div>

---

## Visão geral

Sucessor repensado de uma ferramenta interna de ativação de serviços de telecom. A ideia
é tirar o controle de produtividade da planilha e colocá-lo no app: o analista registra o
que fez, e o gestor vê, em tempo real, quem ativou, quanto e com que rapidez.

### Painel do gestor
![Painel do AtivaPilot](docs/painel.png)

### Placar ao Vivo (modo TV)
Um wallboard para colocar numa TV da sala de operações: a corrida pela meta do mês, por analista.
![Placar ao Vivo](docs/placar.png)

## Recursos

- **App como fonte da verdade** — ativações e tratativas viram registros no banco.
- **Painel de produtividade** — medidor da meta, KPIs e gráficos (por analista, evolução no mês, composição por tipo, tempo médio).
- **Placar ao Vivo** — leaderboard para TV, com a meta mensal por analista.
- **Export** — a planilha vira saída (CSV/Excel), não origem.
- **Dois tipos de registro** — Ativação (varejo) e Tratativa de N1.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS |
| Gráficos | Recharts |
| Backend | Funções serverless em `/api` (padrão Vercel) |
| Banco | Postgres no **Neon** — acessado só pelo backend, nunca pelo navegador |
| Deploy | Vercel · Licença MIT |

## Rodando localmente

```bash
npm install
npm run dev        # só o frontend (usa dados fictícios de src/lib/mockData)
```

Full-stack local (frontend + `/api` + Neon), com a CLI da Vercel:

```bash
npm i -g vercel
cp .env.example .env    # preencha DATABASE_URL
vercel dev
```

O esquema das tabelas está em [`db/schema.sql`](db/schema.sql).

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Serve o build |
| `npm run typecheck` | Checagem de tipos (`tsc --noEmit`) |

## Segurança e privacidade

- Segredos (string do banco etc.) só em variável de ambiente; nunca no código.
- **Região** é uma lista configurável com nomes neutros (`REGIAO-01`…); nomes reais de POP/OLT não vão para o repositório.
- Nome de cliente é dado pessoal (LGPD): os exemplos aqui são **fictícios**; dado real só na instância privada.

## Licença

[MIT](LICENSE) — use, estude e adapte à vontade.
