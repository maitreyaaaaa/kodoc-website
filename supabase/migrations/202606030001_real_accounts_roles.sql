create extension if not exists "pgcrypto";

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  phone text,
  address text,
  city text default 'Hyderabad',
  logo_url text,
  timezone text default 'Asia/Kolkata',
  settings jsonb default '{}'::jsonb,
  patient_id_prefix text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  clinic_id uuid references public.clinics(id) on delete set null,
  roles text[] default '{}'::text[] not null,
  full_name text not null,
  username text unique,
  email text unique not null,
  phone text,
  avatar_url text,
  account_status text default 'pending' not null,
  is_active boolean default false not null,
  last_login_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references public.clinics(id) on delete set null,
  user_id uuid references public.users(id) on delete set null,
  user_name text,
  user_roles text[],
  action text not null,
  entity_type text not null,
  entity_id uuid,
  entity_label text,
  detail text,
  created_at timestamptz default now()
);

create or replace function public.roles_are_valid(input_roles text[])
returns boolean
language sql
immutable
as $$
  select coalesce(input_roles <@ array['super_admin', 'admin', 'receptionist', 'doctor']::text[], true);
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'users_account_status_check'
  ) then
    alter table public.users
      add constraint users_account_status_check
      check (account_status in ('pending', 'active', 'inactive'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'users_roles_valid_check'
  ) then
    alter table public.users
      add constraint users_roles_valid_check
      check (public.roles_are_valid(roles));
  end if;
end $$;

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_clinics_updated_at on public.clinics;
create trigger update_clinics_updated_at
before update on public.clinics
for each row execute function public.update_updated_at();

drop trigger if exists update_users_updated_at on public.users;
create trigger update_users_updated_at
before update on public.users
for each row execute function public.update_updated_at();

create or replace function public.get_current_clinic_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select clinic_id from public.users where id = auth.uid();
$$;

create or replace function public.get_current_roles()
returns text[]
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(roles, '{}'::text[]) from public.users where id = auth.uid();
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select 'super_admin' = any(coalesce(roles, '{}'::text[]))
  from public.users
  where id = auth.uid()
    and account_status = 'active'
    and is_active = true;
$$;

create or replace function public.has_role(required_role text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select required_role = any(coalesce(roles, '{}'::text[]))
  from public.users
  where id = auth.uid()
    and account_status = 'active'
    and is_active = true;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_name text;
begin
  profile_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1),
    'Pending user'
  );

  insert into public.users (
    id,
    email,
    full_name,
    username,
    roles,
    account_status,
    is_active,
    avatar_url
  )
  values (
    new.id,
    new.email,
    profile_name,
    null,
    '{}'::text[],
    'pending',
    false,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

alter table public.clinics enable row level security;
alter table public.users enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "clinics_select_own_or_super_admin" on public.clinics;
create policy "clinics_select_own_or_super_admin"
on public.clinics
for select
using (
  public.is_super_admin()
  or id = public.get_current_clinic_id()
);

drop policy if exists "users_select_self_same_clinic_or_super_admin" on public.users;
create policy "users_select_self_same_clinic_or_super_admin"
on public.users
for select
using (
  id = auth.uid()
  or public.is_super_admin()
  or (
    clinic_id = public.get_current_clinic_id()
    and (
      public.has_role('admin')
      or public.has_role('receptionist')
    )
  )
);

drop policy if exists "audit_logs_select_same_clinic_admins" on public.audit_logs;
create policy "audit_logs_select_same_clinic_admins"
on public.audit_logs
for select
using (
  public.is_super_admin()
  or (
    clinic_id = public.get_current_clinic_id()
    and public.has_role('admin')
  )
);

drop policy if exists "audit_logs_insert_authenticated" on public.audit_logs;
create policy "audit_logs_insert_authenticated"
on public.audit_logs
for insert
with check (
  auth.uid() is not null
  and (
    public.is_super_admin()
    or clinic_id = public.get_current_clinic_id()
  )
);

create index if not exists idx_users_clinic_id on public.users(clinic_id);
create index if not exists idx_users_account_status on public.users(account_status);
create index if not exists idx_audit_logs_clinic_date on public.audit_logs(clinic_id, created_at desc);

insert into public.clinics (
  name,
  slug,
  phone,
  address,
  city,
  patient_id_prefix
)
values (
  'Greenleaf Family Clinic',
  'greenleaf-family-clinic',
  '+91 98765 43210',
  'Road No. 12, Banjara Hills',
  'Hyderabad',
  'GFC'
)
on conflict (slug) do nothing;
