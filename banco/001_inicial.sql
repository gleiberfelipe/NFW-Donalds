-- Pode rodar mais de uma vez: só cria o que ainda não existe.
-- Schema próprio: assim o banco pode ser dividido com outro projeto sem misturar tabelas,
-- e a API pública do Supabase, que só mostra o schema public, não alcança os pedidos.
create schema if not exists donalds;

create table if not exists donalds.categorias (
  id text primary key,
  nome text not null,
  ordem int not null
);

create table if not exists donalds.produtos (
  id text primary key,
  categoria_id text not null references donalds.categorias (id),
  nome text not null,
  descricao text not null,
  preco int not null check (preco > 0), -- em centavos
  ingredientes text[] not null default '{}',
  ordem int not null,
  ativo boolean not null default true
);

create table if not exists donalds.pedidos (
  id uuid primary key default gen_random_uuid(),
  numero int generated always as identity (start with 101) unique, -- a senha do balcão
  cliente uuid not null, -- identificador anônimo guardado no cookie do navegador
  nome text not null,
  consumo text not null check (consumo in ('aqui', 'levar')),
  total int not null check (total > 0),
  sessao_stripe text,
  preferencia_mp text,
  pago_com text check (pago_com in ('stripe', 'mercadopago')),
  pago_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists pedidos_cliente on donalds.pedidos (cliente, criado_em desc);
create index if not exists pedidos_criado_em on donalds.pedidos (criado_em);

create table if not exists donalds.itens_do_pedido (
  pedido_id uuid not null references donalds.pedidos (id) on delete cascade,
  posicao int not null,
  produto_id text not null references donalds.produtos (id),
  nome text not null,
  preco int not null, -- o preço do dia da compra
  quantidade int not null check (quantidade between 1 and 20),
  retirados text[] not null default '{}',
  primary key (pedido_id, posicao)
);
create index if not exists itens_do_pedido_produto on donalds.itens_do_pedido (produto_id);

-- Segunda trava: com RLS ligado e nenhuma política, só a conexão direta do servidor lê e grava.
alter table donalds.categorias enable row level security;
alter table donalds.produtos enable row level security;
alter table donalds.pedidos enable row level security;
alter table donalds.itens_do_pedido enable row level security;
