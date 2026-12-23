-- AtivaPilot — esquema inicial (Postgres / Neon).
-- Dados reais ficam só na instancia privada. Regioes com nomes neutros.

create table if not exists analista (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  email       text not null unique,
  papel       text not null default 'analista' check (papel in ('analista','gestor')),
  foto_url    text,
  meta_mensal integer not null default 300,
  ativo       boolean not null default true
);

create table if not exists regiao (
  id    uuid primary key default gen_random_uuid(),
  nome  text not null,              -- neutro: REGIAO-01, REGIAO-02...
  ativo boolean not null default true
);

create table if not exists ativacao (
  id                uuid primary key default gen_random_uuid(),
  analista_id       uuid not null references analista(id),
  cliente           text not null,  -- PII: so na instancia privada
  tecnico           text,
  data_ativacao     date not null,
  mac_onu           text,
  cto_porta         text,
  regiao_id         uuid references regiao(id),
  tipo              text not null check (tipo in
                      ('os','suporte_rede','internet_residencial','internet_soho','telefonia','migracao','ip_fixo')),
  duracao_min       integer,
  obs               text,
  concluida_logica  boolean not null default false,
  status            text not null default 'concluida' check (status in ('rascunho','concluida','cancelada')),
  criada_em         timestamptz not null default now()
);

create table if not exists tratativa (
  id             uuid primary key default gen_random_uuid(),
  analista_id    uuid not null references analista(id),
  cliente_chamado text not null,
  data           date not null,
  tipo           text not null check (tipo in
                   ('sem_contato_resolvido','manutencao','desautorizacao_onu','upgrade_downgrade','troca_titularidade','encaminhar_telefonia')),
  obs            text,
  criada_em      timestamptz not null default now()
);

-- Auditoria: quem fez o que e quando.
create table if not exists evento (
  id          bigserial primary key,
  analista_id uuid references analista(id),
  acao        text not null,
  entidade    text,
  entidade_id uuid,
  em          timestamptz not null default now()
);

create index if not exists idx_ativacao_analista on ativacao(analista_id);
create index if not exists idx_ativacao_data on ativacao(data_ativacao);
create index if not exists idx_tratativa_analista on tratativa(analista_id);
