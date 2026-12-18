-- Exclusivo para o PostgreSQL descartável de p2.yml, com auth.users simulado.
begin;
set local plpgsql.check_asserts = on;

do $$
declare
  tabela regclass;
  papel text;
  direito text;
begin
  foreach tabela in array array[
    'public.arena_rooms','public.accounts','public.guardian_codes',
    'public.guardian_consents','public.children','public.progress',
    'public.usage_days','public.auth_attempts','public.onboarding_events',
    'public.onboarding_resumo'
  ]::regclass[] loop
    foreach papel in array array['anon','authenticated'] loop
      assert not has_table_privilege(papel, tabela,
        'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'),
        format('Acesso indevido de %s a %s', papel, tabela);
    end loop;
    if tabela = 'public.onboarding_resumo'::regclass then
      assert (select 'security_invoker=true' = any(reloptions) from pg_class where oid = tabela);
    else
      assert (select relrowsecurity from pg_class where oid = tabela), format('Sem RLS em %s', tabela);
      foreach direito in array array['SELECT','INSERT','UPDATE','DELETE'] loop
        assert has_table_privilege('service_role', tabela, direito),
          format('Falta %s em %s', direito, tabela);
      end loop;
    end if;
  end loop;
end $$;

insert into auth.users values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');
set local role service_role;
do $$
declare
  jovem uuid := '00000000-0000-4000-8000-000000000001';
  adulto uuid := '00000000-0000-4000-8000-000000000002';
begin
  insert into public.accounts(user_id,birth,terms_version) values
    (jovem,current_date - interval '15 years','teste'),
    (adulto,date '1980-01-01','teste');
  insert into public.guardian_consents(minor,guardian,terms_version) values (jovem,adulto,'teste');
  begin
    insert into public.guardian_consents(minor,guardian,terms_version) values (jovem,adulto,'teste');
    raise exception 'Dois consentimentos ativos';
  exception when unique_violation then
    null;
  end;
  update public.guardian_consents set revoked_at = now() where minor = jovem;
  insert into public.guardian_consents(minor,guardian,terms_version) values (jovem,adulto,'teste');

  -- Duas escritas sucessivas partem da mesma versão.
  insert into public.progress(user_id,version,data) values (jovem,1,'inicial');
  update public.progress set version=2,data='primeira' where user_id=jovem and version=1;
  assert found;
  update public.progress set version=2,data='atrasada' where user_id=jovem and version=1;
  assert not found;
  assert (select data='primeira' from public.progress where user_id=jovem);

  insert into public.arena_rooms(code,expires,payload) values ('TEST22',123,'{}');
  update public.arena_rooms set version=2 where code='TEST22' and version=1;
  assert found;
  update public.arena_rooms set version=3 where code='TEST22' and version=1;
  assert not found;
end $$;

-- Isolar o efeito da RLS mesmo com permissão temporária de leitura.
reset role;
grant select on public.progress, public.arena_rooms to anon, authenticated;
set local role anon;
do $$ begin
  assert not exists (select from public.progress);
  assert not exists (select from public.arena_rooms);
end $$;
set local role authenticated;
do $$ begin
  assert not exists (select from public.progress);
  assert not exists (select from public.arena_rooms);
end $$;
rollback;

-- Exclusivo do contêiner descartável. Confirmar rollback e persistência
-- em conexões distintas do servidor, sem simular login do Supabase Auth.
\connect postgres
set plpgsql.check_asserts = on;
do $$ begin
  assert not exists (select from auth.users);
  assert not exists (select from public.arena_rooms);
  assert not has_table_privilege('authenticated','public.progress','select');
end $$;
begin;
insert into auth.users values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002');
set local role service_role;
insert into public.accounts(user_id,birth,terms_version)
select id,date '1990-01-01','teste' from (values
 ('00000000-0000-4000-8000-000000000001'::uuid),
 ('00000000-0000-4000-8000-000000000002'::uuid)) as jogadores(id);
insert into public.progress(user_id,version,data) values
 ('00000000-0000-4000-8000-000000000001',1,'Alfa'),
 ('00000000-0000-4000-8000-000000000002',1,'Beta');
insert into public.arena_rooms(code,expires,payload) values ('DUEL22',2000000000,'{"placar":[3,2]}');
commit;
\connect postgres
set plpgsql.check_asserts = on;
set role service_role;
do $$ begin
  assert (select count(*)=2 from public.progress);
  update public.progress set version=2,data='Alfa2'
    where user_id='00000000-0000-4000-8000-000000000001' and version=1;
  assert found;
  assert (select count(*)=1 from public.progress where data='Beta' and version=1);
  assert exists (select from public.arena_rooms where code='DUEL22' and payload->'placar'='[3,2]'::jsonb);
end $$;
