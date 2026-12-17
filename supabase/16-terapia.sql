-- 16 · TERAPIA — schema do Supabase
-- Rode este arquivo no SQL Editor do projeto Supabase.
-- Depois crie o usuário da Caroline em Authentication > Users e rode o INSERT final.

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Contatos do formulário "Agendar conversa"
-- ------------------------------------------------------------
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  whatsapp text not null check (char_length(btrim(whatsapp)) between 8 and 30),
  email text not null check (char_length(btrim(email)) between 5 and 160),
  subject text not null check (char_length(btrim(subject)) between 2 and 80),
  message text check (message is null or char_length(message) <= 4000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  source text not null default 'site' check (source = 'site')
);

create index if not exists contact_requests_created_at_idx
  on public.contact_requests (created_at desc);

-- ------------------------------------------------------------
-- Depoimentos enviados por clientes
-- O contato fica privado; só o painel administrativo vê.
-- ------------------------------------------------------------
create table if not exists public.testimonial_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  display_name text not null check (char_length(btrim(display_name)) between 2 and 60),
  age integer check (age is null or (age between 18 and 120)),
  service text not null check (char_length(btrim(service)) between 2 and 80),
  message text not null check (char_length(btrim(message)) between 20 and 1200),
  contact text not null check (char_length(btrim(contact)) between 5 and 160),
  consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  approved_at timestamptz,
  moderated_at timestamptz,
  moderation_note text
);

create index if not exists testimonial_submissions_status_idx
  on public.testimonial_submissions (status, created_at desc);

-- ------------------------------------------------------------
-- Quem pode entrar no painel
-- ------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_requests enable row level security;
alter table public.testimonial_submissions enable row level security;
alter table public.admin_users enable row level security;

-- Função security definer: evita recursão de RLS ao checar o admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ------------------------------------------------------------
-- Políticas: contatos
-- ------------------------------------------------------------
drop policy if exists "contact_insert_public" on public.contact_requests;
create policy "contact_insert_public"
  on public.contact_requests
  for insert
  to anon, authenticated
  with check (status = 'new' and source = 'site');

drop policy if exists "contact_admin_select" on public.contact_requests;
create policy "contact_admin_select"
  on public.contact_requests
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact_admin_update" on public.contact_requests;
create policy "contact_admin_update"
  on public.contact_requests
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "contact_admin_delete" on public.contact_requests;
create policy "contact_admin_delete"
  on public.contact_requests
  for delete
  to authenticated
  using (public.is_admin());

-- O público pode inserir, mas não listar os contatos.
revoke select on public.contact_requests from anon;

-- ------------------------------------------------------------
-- Políticas: depoimentos
-- ------------------------------------------------------------
drop policy if exists "testimonial_insert_public" on public.testimonial_submissions;
create policy "testimonial_insert_public"
  on public.testimonial_submissions
  for insert
  to anon, authenticated
  with check (
    consent = true
    and status = 'pending'
    and approved_at is null
    and moderated_at is null
  );

drop policy if exists "testimonial_admin_select" on public.testimonial_submissions;
create policy "testimonial_admin_select"
  on public.testimonial_submissions
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "testimonial_admin_update" on public.testimonial_submissions;
create policy "testimonial_admin_update"
  on public.testimonial_submissions
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "testimonial_admin_delete" on public.testimonial_submissions;
create policy "testimonial_admin_delete"
  on public.testimonial_submissions
  for delete
  to authenticated
  using (public.is_admin());

revoke select on public.testimonial_submissions from anon;

-- O público só lê os depoimentos aprovados, por uma view sem contato/email.
create or replace view public.public_testimonials as
select id, display_name, age, service, message, approved_at
from public.testimonial_submissions
where status = 'approved' and approved_at is not null;

revoke all on public.public_testimonials from public;
grant select on public.public_testimonials to anon, authenticated;

-- ------------------------------------------------------------
-- Política: o admin vê o próprio registro
-- ------------------------------------------------------------
drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- ------------------------------------------------------------
-- Aprovação consistente
-- ------------------------------------------------------------
create or replace function public.set_testimonial_moderation()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_at := now();
  elsif new.status <> 'approved' then
    new.approved_at := null;
  end if;

  if new.status is distinct from old.status then
    new.moderated_at := now();
  end if;

  return new;
end;
$$;

drop trigger if exists testimonial_moderation_trigger on public.testimonial_submissions;
create trigger testimonial_moderation_trigger
  before update on public.testimonial_submissions
  for each row
  execute function public.set_testimonial_moderation();

-- ------------------------------------------------------------
-- DEPOIS de criar o usuário em Authentication > Users:
-- troque o e-mail e rode:
--
-- insert into public.admin_users (user_id, email)
-- select id, email from auth.users
-- where email = 'EMAIL_DA_CAROLINE'
-- on conflict (user_id) do nothing;
-- ------------------------------------------------------------
