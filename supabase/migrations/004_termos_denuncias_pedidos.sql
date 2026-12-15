-- 004 — Aceite dos termos, denúncias de imagem e pedidos (Play Store)
--
-- 1. consents: o "li e aceito" da primeira entrada (Termos de Uso, Política de
--    Privacidade e autorização de uso da imagem), por conta Google ou por
--    aparelho da demonstração. Guarda a versão aceita e quando: serve de prova.
-- 2. reports: o botão "Denunciar imagem" da tela de resultado (exigência da
--    Google Play para apps que geram imagens com IA). A imagem não é guardada:
--    só o motivo, o corte/cor usados e quem denunciou.
-- 3. requests: pedidos feitos pelas páginas do site (excluir conta e dados,
--    dúvidas de privacidade, contato). O painel mostra e marca como resolvido.

create table if not exists app.consents (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  email text,
  demo_id text,
  version text not null,
  ip_hash text,
  check (email is not null or demo_id is not null)
);
create index if not exists consents_email_idx on app.consents (email, version) where email is not null;
create index if not exists consents_demo_idx on app.consents (demo_id, version) where demo_id is not null;

create table if not exists app.reports (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  generation_id bigint references app.generations (id) on delete set null,
  tenant_id uuid references app.tenants (id) on delete set null,
  email text,
  demo_id text,
  cut_id text,
  color_id text,
  reason text not null check (reason in ('ofensiva', 'rosto', 'defeito', 'outro')),
  comment text,
  status text not null default 'open' check (status in ('open', 'done')),
  resolved_by text,
  resolved_at timestamptz
);
create index if not exists reports_at_idx on app.reports (at desc);

create table if not exists app.requests (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('delete_account', 'privacy', 'contact')),
  name text,
  email text not null,
  message text,
  ip_hash text,
  status text not null default 'open' check (status in ('open', 'done')),
  resolved_by text,
  resolved_at timestamptz
);
create index if not exists requests_at_idx on app.requests (at desc);

alter table app.consents enable row level security;
alter table app.reports enable row level security;
alter table app.requests enable row level security;

-- Já aceitou esta versão dos termos? (conta Google ou aparelho da demonstração)
create or replace function public.bs_terms_status(p_secret text, p_email text, p_demo_id text, p_version text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform app.check_secret(p_secret);
  if coalesce(p_email, '') <> '' then
    return exists (select 1 from app.consents where email = lower(p_email) and version = p_version);
  end if;
  if coalesce(p_demo_id, '') <> '' then
    return exists (select 1 from app.consents where demo_id = p_demo_id and version = p_version);
  end if;
  return false;
end $$;

-- Registra o aceite (uma vez por conta/aparelho e versão)
create or replace function public.bs_terms_accept(p_secret text, p_email text, p_demo_id text, p_version text, p_ip_hash text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
        v_demo text := nullif(trim(coalesce(p_demo_id, '')), '');
begin
  perform app.check_secret(p_secret);
  if v_email is null and v_demo is null then raise exception 'Conta inválida.'; end if;
  if coalesce(p_version, '') = '' or length(p_version) > 20 then raise exception 'Versão inválida.'; end if;
  if v_email is not null then
    if exists (select 1 from app.consents where email = v_email and version = p_version) then return; end if;
    insert into app.consents (email, version, ip_hash) values (v_email, p_version, p_ip_hash);
  else
    if exists (select 1 from app.consents where demo_id = v_demo and version = p_version) then return; end if;
    insert into app.consents (demo_id, version, ip_hash) values (v_demo, p_version, p_ip_hash);
  end if;
end $$;

-- "Denunciar imagem": só aceita a imagem de quem denuncia; até 20 denúncias por dia por conta/aparelho
create or replace function public.bs_report_add(
  p_secret text, p_email text, p_demo_id text, p_generation_id bigint,
  p_cut text, p_color text, p_reason text, p_comment text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
        v_demo text := nullif(trim(coalesce(p_demo_id, '')), '');
        v_gen app.generations;
        v_tenant uuid;
        v_today int;
begin
  perform app.check_secret(p_secret);
  if v_email is null and v_demo is null then raise exception 'Conta inválida.'; end if;
  if p_reason not in ('ofensiva', 'rosto', 'defeito', 'outro') then raise exception 'Escolha o motivo da denúncia.'; end if;
  select count(*)::int into v_today from app.reports
   where (email = v_email or demo_id = v_demo) and at >= now() - interval '1 day';
  if v_today >= 20 then return jsonb_build_object('ok', false, 'code', 'too_many'); end if;
  if p_generation_id is not null then
    select * into v_gen from app.generations
     where id = p_generation_id and ((v_email is not null and email = v_email) or (v_demo is not null and demo_id = v_demo));
  end if;
  v_tenant := v_gen.tenant_id;
  if v_tenant is null and v_email is not null then
    select tenant_id into v_tenant from app.generations where email = v_email and tenant_id is not null order by id desc limit 1;
  end if;
  insert into app.reports (generation_id, tenant_id, email, demo_id, cut_id, color_id, reason, comment)
  values (v_gen.id, v_tenant, v_email, case when v_email is null then v_demo end,
          coalesce(v_gen.cut_id, nullif(left(coalesce(p_cut, ''), 80), '')),
          coalesce(v_gen.color_id, nullif(left(coalesce(p_color, ''), 80), '')),
          p_reason, nullif(left(trim(coalesce(p_comment, '')), 500), ''));
  return jsonb_build_object('ok', true);
end $$;

-- Pedidos pelo site (excluir conta, privacidade, contato): até 5 por dia por internet (IP)
create or replace function public.bs_request_add(
  p_secret text, p_kind text, p_name text, p_email text, p_message text, p_ip_hash text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(trim(coalesce(p_email, '')));
begin
  perform app.check_secret(p_secret);
  if p_kind not in ('delete_account', 'privacy', 'contact') then raise exception 'Tipo de pedido inválido.'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 200 then raise exception 'Informe um e-mail válido.'; end if;
  if (select count(*) from app.requests where ip_hash = p_ip_hash and at >= now() - interval '1 day') >= 5 then
    return jsonb_build_object('ok', false, 'code', 'too_many');
  end if;
  insert into app.requests (kind, name, email, message, ip_hash)
  values (p_kind, nullif(left(trim(coalesce(p_name, '')), 120), ''), v_email,
          nullif(left(trim(coalesce(p_message, '')), 2000), ''), p_ip_hash);
  return jsonb_build_object('ok', true);
end $$;

-- Painel: denúncias e pedidos (os 100 mais recentes de cada) e quantos estão em aberto
create or replace function public.bs_admin_inbox(p_secret text, p_actor text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform app.require_admin(p_secret, p_actor);
  return jsonb_build_object(
    'open_reports', (select count(*) from app.reports where status = 'open'),
    'open_requests', (select count(*) from app.requests where status = 'open'),
    'reports', (select coalesce(jsonb_agg(x order by x.at desc), '[]'::jsonb) from (
      select r.id, r.at, r.reason, r.comment, r.status, r.cut_id, r.color_id, r.resolved_by, r.resolved_at,
             coalesce(r.email, case when r.demo_id is not null then 'Demonstração' end) as who,
             t.name as salon
        from app.reports r left join app.tenants t on t.id = r.tenant_id
       order by r.at desc limit 100) x),
    'requests', (select coalesce(jsonb_agg(x order by x.at desc), '[]'::jsonb) from (
      select id, at, kind, name, email, message, status, resolved_by, resolved_at
        from app.requests order by at desc limit 100) x)
  );
end $$;

-- Painel: marca uma denúncia ou um pedido como resolvido (ou reabre)
create or replace function public.bs_admin_inbox_resolve(p_secret text, p_actor text, p_kind text, p_id bigint, p_done boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_status text := case when p_done then 'done' else 'open' end;
begin
  perform app.require_admin(p_secret, p_actor);
  if p_kind = 'report' then
    update app.reports set status = v_status, resolved_by = case when p_done then lower(p_actor) end,
           resolved_at = case when p_done then now() end where id = p_id;
  elsif p_kind = 'request' then
    update app.requests set status = v_status, resolved_by = case when p_done then lower(p_actor) end,
           resolved_at = case when p_done then now() end where id = p_id;
  else
    raise exception 'Tipo inválido.';
  end if;
  if not found then raise exception 'Item não encontrado.'; end if;
  perform app.audit(lower(p_actor), p_kind || case when p_done then '_resolve' else '_reopen' end, null, jsonb_build_object('id', p_id));
end $$;

-- Permissões (as mesmas regras da 001): internas fechadas; API só com a senha interna
revoke all on all functions in schema app from public, anon, authenticated;
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'bs\_%' loop
    execute format('revoke all on function %s from public, authenticated', f.sig);
    execute format('grant execute on function %s to anon', f.sig);
  end loop;
end $$;
