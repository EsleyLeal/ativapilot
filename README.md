# AtivaPilot

Ativação de serviços e produtividade para o NOC. O app é a **fonte da verdade**: cada ativação e cada tratativa de N1 vira um registro; o gestor acompanha a produtividade por um **painel** e por um **Placar ao Vivo** (modo TV), e ainda exporta CSV/Excel quando quiser.

Sucessor "10x" do `service-activator-toolkit`, pensado para portfólio, com foco em UX e segurança.

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS. Gráficos com **Recharts**.
- **Backend:** funções serverless em `/api` (padrão Vercel).
- **Banco:** Postgres no **Neon** — acessado **apenas pelo backend**, nunca pelo navegador.
- **Deploy:** Vercel. Licença MIT.

## Rodar local

```bash
npm install
npm run dev        # só o frontend (usa dados fictícios de src/lib/mockData)
```

Full-stack local (frontend + /api + Neon), com a CLI da Vercel:

```bash
npm i -g vercel
vercel dev
```

Antes, copie `.env.example` para `.env` e preencha `DATABASE_URL`. O esquema das tabelas está em `db/schema.sql`.

## Identidade visual

Conceito "Quadro de Operações": papel claro + tinta quase-preta, acento **verde-pinho** (`#0b6b55`), tipografia Archivo + IBM Plex Sans. O Placar ao Vivo usa um wallboard escuro.

## Segurança e privacidade

- Segredos (string do banco etc.) só em variável de ambiente; nunca no código.
- **Região** é uma lista configurável com **nomes neutros** (`REGIAO-01`…); nomes reais de POP/OLT não vão para o repositório.
- Nome de cliente é dado pessoal (LGPD): os exemplos aqui são **fictícios**; dado real só na instância privada.
