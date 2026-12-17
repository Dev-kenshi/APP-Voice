-- Cole uma vez no SQL Editor do Supabase, depois de arena.sql. Só o servidor lê estas tabelas.
create table if not exists public.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  birth date not null,
  age_verified_at timestamptz, -- preencha só após aferição por método confiável
  terms_version text not null,
  terms_at timestamptz not null default now()
);
create table if not exists public.guardian_codes (
  code_hash text primary key,
  minor uuid not null references public.accounts(user_id) on delete cascade,
  expires double precision not null
);
create table if not exists public.guardian_consents (
  id bigint generated always as identity primary key,
  minor uuid not null references public.accounts(user_id) on delete cascade,
  guardian uuid not null references public.accounts(user_id) on delete cascade,
  scope jsonb not null default '[]',
  minutes smallint not null default 0, -- limite diário em minutos. 0 deixa sem limite
  terms_version text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  check (minor <> guardian)
);
create unique index if not exists one_active_consent on public.guardian_consents (minor) where revoked_at is null;
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  guardian uuid not null references public.accounts(user_id) on delete cascade,
  nickname text not null check (char_length(nickname) <= 16),
  avatar smallint not null,
  birth date not null,
  pin_hash text not null,
  minutes smallint not null default 15,
  style smallint,
  terms_version text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.progress (
  user_id uuid primary key references public.accounts(user_id) on delete cascade,
  version integer not null,
  data text not null check (length(data) <= 2000000),
  updated_at timestamptz not null default now()
);
-- subject é um adolescente ou um perfil Kids. O servidor apaga as linhas na exclusão.
create table if not exists public.usage_days (
  subject uuid not null, day date not null,
  seconds integer not null default 0, stars integer not null default 0,
  last double precision not null,
  primary key (subject, day)
);
create table if not exists public.auth_attempts (key text not null, at double precision not null);
create index if not exists auth_attempts_key on public.auth_attempts (key, at);
create table if not exists public.onboarding_events (
  day date not null default current_date,
  step text not null, event text not null, ms integer not null, band text not null
);
do $$ declare t text; begin
  foreach t in array array['accounts','guardian_codes','guardian_consents','children','auth_attempts','onboarding_events','progress','usage_days'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;
-- Conclusão, abandono, ativação e tempo por etapa e faixa.
create or replace view public.onboarding_resumo with (security_invoker = true) as
  select day, band, step, event, count(*) as total, round(avg(ms)) as ms_medio
  from public.onboarding_events group by day, band, step, event;
revoke all on public.onboarding_resumo from anon, authenticated;
