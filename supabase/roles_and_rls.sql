-- ============================================================
-- Roles + whitelist + RLS (Supabase)
-- ============================================================

-- 1) Profiles (source of truth del rol)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'USER' check (role in ('USER', 'ADMIN')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 2) Whitelist de correos admin
create table if not exists public.admin_whitelist (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_whitelist enable row level security;

-- 3) Helpers de seguridad
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'ADMIN'
  );
$$;

grant execute on function public.is_admin() to authenticated, anon;

create or replace function public.is_email_whitelisted(email_to_check text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_whitelist w
    where lower(w.email) = lower(email_to_check)
  );
$$;

grant execute on function public.is_email_whitelisted(text) to authenticated, anon;

-- 4) Trigger: crear profile al registrar usuario (default USER / ADMIN por whitelist)
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_whitelisted boolean;
begin
  is_whitelisted := public.is_email_whitelisted(new.email);

  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when is_whitelisted then 'ADMIN' else 'USER' end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_user_profile();

-- 5) Funciones server-side para asegurar profile y sincronizar whitelist en login
create or replace function public.ensure_profile_for_auth_user()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_uid uuid;
begin
  current_uid := auth.uid();
  if current_uid is null then
    return;
  end if;

  insert into public.profiles (id, full_name, role)
  select
    u.id,
    coalesce(u.raw_user_meta_data->>'full_name', ''),
    'USER'
  from auth.users u
  where u.id = current_uid
  on conflict (id) do nothing;
end;
$$;

grant execute on function public.ensure_profile_for_auth_user() to authenticated;

create or replace function public.sync_profile_role_from_whitelist()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  current_uid uuid;
  current_email text;
  should_be_admin boolean;
  current_role text;
begin
  current_uid := auth.uid();
  if current_uid is null then
    return 'USER';
  end if;

  perform public.ensure_profile_for_auth_user();

  select u.email into current_email
  from auth.users u
  where u.id = current_uid;

  should_be_admin := public.is_email_whitelisted(current_email);

  select p.role into current_role
  from public.profiles p
  where p.id = current_uid;

  -- Auto-promocion por whitelist.
  if should_be_admin and current_role <> 'ADMIN' then
    update public.profiles
    set role = 'ADMIN'
    where id = current_uid;
    return 'ADMIN';
  end if;

  -- Si no esta en whitelist, conserva su rol actual
  -- (permite asignacion manual sin bloquearla).
  return coalesce(current_role, 'USER');
end;
$$;

grant execute on function public.sync_profile_role_from_whitelist() to authenticated;

-- 6) Policies profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_update_own_no_role_change" on public.profiles;
create policy "profiles_update_own_no_role_change"
on public.profiles
for update
using (auth.uid() = id)
with check (
  auth.uid() = id
  and role = (
    select p.role
    from public.profiles p
    where p.id = auth.uid()
  )
);

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
on public.profiles
for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

-- 7) Policies admin_whitelist (solo admin)
drop policy if exists "admin_whitelist_admin_read" on public.admin_whitelist;
create policy "admin_whitelist_admin_read"
on public.admin_whitelist
for select
using (public.is_admin());

drop policy if exists "admin_whitelist_admin_insert" on public.admin_whitelist;
create policy "admin_whitelist_admin_insert"
on public.admin_whitelist
for insert
with check (public.is_admin());

drop policy if exists "admin_whitelist_admin_delete" on public.admin_whitelist;
create policy "admin_whitelist_admin_delete"
on public.admin_whitelist
for delete
using (public.is_admin());

-- 8) Policies de negocio
-- products: lectura publica, escritura solo admin
do $$
begin
  if to_regclass('public.products') is not null then
    alter table public.products enable row level security;

    drop policy if exists "products_public_read" on public.products;
    create policy "products_public_read"
    on public.products
    for select
    using (true);

    drop policy if exists "products_admin_insert" on public.products;
    create policy "products_admin_insert"
    on public.products
    for insert
    with check (public.is_admin());

    drop policy if exists "products_admin_update" on public.products;
    create policy "products_admin_update"
    on public.products
    for update
    using (public.is_admin())
    with check (public.is_admin());

    drop policy if exists "products_admin_delete" on public.products;
    create policy "products_admin_delete"
    on public.products
    for delete
    using (public.is_admin());
  end if;
end;
$$;

-- orders/promotions/auctions: escritura solo admin
do $$
begin
  if to_regclass('public.orders') is not null then
    alter table public.orders enable row level security;

    drop policy if exists "orders_admin_insert" on public.orders;
    create policy "orders_admin_insert"
    on public.orders
    for insert
    with check (public.is_admin());

    drop policy if exists "orders_admin_update" on public.orders;
    create policy "orders_admin_update"
    on public.orders
    for update
    using (public.is_admin())
    with check (public.is_admin());

    drop policy if exists "orders_admin_delete" on public.orders;
    create policy "orders_admin_delete"
    on public.orders
    for delete
    using (public.is_admin());
  end if;
end;
$$;

do $$
begin
  if to_regclass('public.promotions') is not null then
    alter table public.promotions enable row level security;

    drop policy if exists "promotions_admin_insert" on public.promotions;
    create policy "promotions_admin_insert"
    on public.promotions
    for insert
    with check (public.is_admin());

    drop policy if exists "promotions_admin_update" on public.promotions;
    create policy "promotions_admin_update"
    on public.promotions
    for update
    using (public.is_admin())
    with check (public.is_admin());

    drop policy if exists "promotions_admin_delete" on public.promotions;
    create policy "promotions_admin_delete"
    on public.promotions
    for delete
    using (public.is_admin());
  end if;
end;
$$;

do $$
begin
  if to_regclass('public.auctions') is not null then
    alter table public.auctions enable row level security;

    drop policy if exists "auctions_admin_insert" on public.auctions;
    create policy "auctions_admin_insert"
    on public.auctions
    for insert
    with check (public.is_admin());

    drop policy if exists "auctions_admin_update" on public.auctions;
    create policy "auctions_admin_update"
    on public.auctions
    for update
    using (public.is_admin())
    with check (public.is_admin());

    drop policy if exists "auctions_admin_delete" on public.auctions;
    create policy "auctions_admin_delete"
    on public.auctions
    for delete
    using (public.is_admin());
  end if;
end;
$$;
