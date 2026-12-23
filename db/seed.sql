-- AtivaPilot — dados de EXEMPLO (fictícios) para ver o app funcionando.
-- Rode depois do schema.sql. Nada aqui é real: clientes fictícios, regiões neutras.
-- Idempotente o suficiente para um ambiente de demonstração limpo.

insert into regiao (nome) values
  ('REGIAO-01'), ('REGIAO-02'), ('REGIAO-03'), ('REGIAO-04');

insert into analista (nome, email, papel, meta_mensal) values
  ('Ana R.',  'ana@exemplo.local',   'analista', 300),
  ('Bruno L.','bruno@exemplo.local', 'analista', 300),
  ('Carla M.','carla@exemplo.local', 'analista', 300),
  ('Diego S.','diego@exemplo.local', 'analista', 300),
  ('Ela F.',  'ela@exemplo.local',   'analista', 300),
  ('Gestor',  'gestor@exemplo.local','gestor',   0);

-- Ativações do mês corrente, volume diferente por analista para o placar ter disputa.
insert into ativacao
  (analista_id, cliente, tecnico, data_ativacao, regiao_id, tipo, duracao_min, concluida_logica, status)
select
  a.id,
  'Cliente Fictício ' || g,
  'Téc. ' || (1 + (g % 9)),
  date_trunc('month', current_date) + (((g % 26)) || ' days')::interval,
  (select id from regiao order by random() limit 1),
  (array['internet_residencial','internet_soho','telefonia','migracao','ip_fixo'])[1 + floor(random() * 5)],
  8 + floor(random() * 16),
  (random() < 0.94),
  case when random() < 0.94 then 'concluida' else 'rascunho' end
from analista a
join generate_series(1,
  case a.nome
    when 'Ana R.'   then 58
    when 'Bruno L.' then 52
    when 'Carla M.' then 44
    when 'Diego S.' then 31
    else 24
  end) g on true
where a.papel = 'analista';

-- Algumas tratativas de N1 no mês.
insert into tratativa (analista_id, cliente_chamado, data, tipo)
select
  a.id,
  'Chamado ' || (1000 + g),
  date_trunc('month', current_date) + (((g % 26)) || ' days')::interval,
  (array['sem_contato_resolvido','manutencao','desautorizacao_onu','upgrade_downgrade','troca_titularidade','encaminhar_telefonia'])[1 + floor(random() * 6)]
from analista a
join generate_series(1, 6) g on true
where a.papel = 'analista';
