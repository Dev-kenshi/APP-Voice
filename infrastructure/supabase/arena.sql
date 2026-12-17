-- Cole uma vez no SQL Editor do Supabase. Pode ser repetido sem perder salas.
create table if not exists public.arena_rooms (
  code text primary key check (code ~ '^[A-Z2-9]{6}$'),
  expires double precision not null,
  version integer not null default 1,
  payload jsonb not null
);
create index if not exists arena_expiry on public.arena_rooms (expires);
-- Navegadores nunca leem a tabela, que contém as respostas. Só o servidor acessa.
alter table public.arena_rooms enable row level security;
revoke all on public.arena_rooms from anon, authenticated;
grant select, insert, update, delete on public.arena_rooms to service_role;
