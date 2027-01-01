-- JajanRadar: skema awal untuk Supabase (PostgreSQL + PostGIS)
-- Uang: bigint rupiah. Jumlah bahan: satuan dasar g, ml, atau pcs.
-- Perubahan pesanan, penjualan, stok, lokasi, dan verifikasi dilakukan Edge Functions.

create extension if not exists postgis;

create type user_role as enum ('buyer', 'merchant', 'admin');
create type merchant_type as enum ('keliling', 'booth', 'warung', 'rumahan');
create type review_state as enum ('pending', 'approved', 'rejected');
create type base_unit as enum ('g', 'ml', 'pcs');
create type payment_method as enum ('tunai', 'qris');
create type stock_reason as enum ('pembelian', 'penjualan', 'terbuang', 'koreksi', 'pembatalan');
create type order_status as enum (
  'menunggu', 'diterima', 'diproses', 'siap', 'selesai',
  'ditolak', 'dibatalkan', 'kedaluwarsa', 'tidak_diambil'
);

-- ---------- Pengguna dan toko ----------

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Pengguna' check (char_length(display_name) between 1 and 80),
  role user_role not null default 'buyer',
  order_blocked_until timestamptz,
  created_at timestamptz not null default now()
);

create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.users(id) on delete set null,
  name text not null check (char_length(name) between 2 and 100),
  type merchant_type not null,
  category text not null,
  description text,
  photo_path text,
  timezone text not null default 'Asia/Jakarta'
    check (timezone in ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura')),
  target_margin numeric(4,3) not null default 0.400 check (target_margin >= 0 and target_margin < 1),
  is_open boolean not null default false,
  profile_status review_state not null default 'pending',
  halal_verified boolean not null default false,
  rating_avg numeric(3,2) not null default 0,
  rating_count integer not null default 0,
  suspended_at timestamptz,
  created_at timestamptz not null default now()
);
create index merchants_owner_idx on public.merchants(owner_id);

-- Data yang tidak boleh terlihat publik.
create table public.merchant_private (
  merchant_id uuid primary key references public.merchants(id) on delete cascade,
  phone text,
  address text,
  exact_location geography(point, 4326)
);

create table public.merchant_documents (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  kind text not null check (kind in ('halal', 'pirt', 'bpom', 'nib')),
  document_number text,
  file_path text,
  status review_state not null default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index merchant_documents_merchant_idx on public.merchant_documents(merchant_id);

create table public.merchant_hours (
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  primary key (merchant_id, weekday, opens_at)
);

-- Hanya titik publik terakhir. Untuk usaha rumahan, isi titik perkiraan.
create table public.merchant_locations (
  merchant_id uuid primary key references public.merchants(id) on delete cascade,
  location geography(point, 4326) not null,
  is_approximate boolean not null default false,
  updated_at timestamptz not null default now()
);
create index merchant_locations_geo_idx on public.merchant_locations using gist(location);

-- ---------- Menu, bahan, dan stok ----------

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text,
  category text,
  price bigint not null check (price >= 0),
  packaging_cost bigint not null default 0 check (packaging_cost >= 0),
  overhead_cost bigint not null default 0 check (overhead_cost >= 0),
  photo_path text,
  is_spicy boolean,
  is_available boolean not null default true,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, merchant_id)
);
create index menus_merchant_idx on public.menus(merchant_id) where archived_at is null;

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null,
  unit base_unit not null,
  stock_qty numeric(14,3) not null default 0,
  avg_unit_cost numeric(14,4) not null default 0 check (avg_unit_cost >= 0),
  low_stock_qty numeric(14,3) check (low_stock_qty >= 0),
  created_at timestamptz not null default now(),
  unique (id, merchant_id),
  unique (merchant_id, name)
);

-- merchant_id ikut disimpan supaya bahan toko lain tidak bisa dipakai.
create table public.recipes (
  merchant_id uuid not null,
  menu_id uuid not null,
  ingredient_id uuid not null,
  qty numeric(14,3) not null check (qty > 0),
  primary key (menu_id, ingredient_id),
  foreign key (menu_id, merchant_id) references public.menus(id, merchant_id) on delete cascade,
  foreign key (ingredient_id, merchant_id) references public.ingredients(id, merchant_id)
);
create index recipes_ingredient_idx on public.recipes(ingredient_id);

-- ---------- Pesanan ----------

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references public.users(id) on delete set null,
  merchant_id uuid not null references public.merchants(id),
  client_key uuid not null,
  status order_status not null default 'menunggu',
  total bigint not null check (total >= 0),
  note text check (char_length(note) <= 300),
  status_reason text,
  expires_at timestamptz not null default now() + interval '5 minutes',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (buyer_id, client_key)
);
create index orders_merchant_idx on public.orders(merchant_id, status, created_at desc);
create index orders_pending_idx on public.orders(expires_at) where status = 'menunggu';

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_id uuid references public.menus(id) on delete set null,
  menu_name text not null,
  qty integer not null check (qty between 1 and 100),
  unit_price bigint not null check (unit_price >= 0)
);
create index order_items_order_idx on public.order_items(order_id);

-- ---------- Penjualan, stok, dan biaya ----------

-- id dibuat di perangkat supaya sinkronisasi ulang tidak membuat duplikat.
create table public.sales (
  id uuid primary key,
  merchant_id uuid not null references public.merchants(id),
  order_id uuid unique references public.orders(id),
  payment payment_method not null,
  total bigint not null check (total >= 0),
  cogs_total bigint not null default 0 check (cogs_total >= 0),
  cogs_complete boolean not null default false,
  sold_at timestamptz not null,
  synced_at timestamptz not null default now(),
  voided_at timestamptz,
  void_reason text,
  check (voided_at is null or void_reason is not null)
);
create index sales_merchant_time_idx on public.sales(merchant_id, sold_at desc);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  menu_id uuid references public.menus(id) on delete set null,
  menu_name text not null,
  qty integer not null check (qty > 0),
  unit_price bigint not null check (unit_price >= 0),
  unit_cogs bigint check (unit_cogs >= 0)
);
create index sale_items_sale_idx on public.sale_items(sale_id);

create table public.stock_movements (
  id uuid primary key,
  merchant_id uuid not null references public.merchants(id),
  ingredient_id uuid not null,
  sale_id uuid references public.sales(id),
  reason stock_reason not null,
  qty_change numeric(14,3) not null check (qty_change <> 0),
  total_cost bigint check (total_cost >= 0),
  occurred_at timestamptz not null default now(),
  foreign key (ingredient_id, merchant_id) references public.ingredients(id, merchant_id),
  check (reason <> 'pembelian' or (qty_change > 0 and total_cost is not null)),
  check (reason not in ('penjualan', 'terbuang') or qty_change < 0)
);
create index stock_movements_ingredient_idx on public.stock_movements(ingredient_id, occurred_at desc);

create table public.expenses (
  id uuid primary key,
  merchant_id uuid not null references public.merchants(id),
  category text not null,
  amount bigint not null check (amount > 0),
  note text,
  occurred_at timestamptz not null default now()
);
create index expenses_merchant_time_idx on public.expenses(merchant_id, occurred_at desc);

-- ---------- Interaksi pembeli ----------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  buyer_id uuid references public.users(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);
create index reviews_merchant_idx on public.reviews(merchant_id, created_at desc);

create table public.favorites (
  user_id uuid not null references public.users(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  notify_nearby boolean not null default false,
  last_notified_at timestamptz,
  primary key (user_id, merchant_id)
);

-- Dipilih sendiri oleh pembeli, bukan lokasi langsung. Bulatkan sebelum disimpan.
create table public.notification_areas (
  user_id uuid primary key references public.users(id) on delete cascade,
  area geography(point, 4326) not null,
  radius_m integer not null default 500 check (radius_m between 200 and 2000),
  created_at timestamptz not null default now()
);

create table public.device_tokens (
  token text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  app text not null check (app in ('mitra', 'pembeli')),
  updated_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.users(id) on delete set null,
  merchant_id uuid references public.merchants(id) on delete cascade,
  review_id uuid references public.reviews(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(merchant_id, review_id) = 1)
);

-- ---------- AI dan audit ----------

create table public.ai_drafts (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  kind text not null check (kind in ('nota', 'suara', 'teks')),
  payload jsonb not null,
  confirmed_at timestamptz,
  expires_at timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now()
);

create table public.ai_usage_logs (
  id bigint generated always as identity primary key,
  user_id uuid references public.users(id) on delete set null,
  merchant_id uuid references public.merchants(id) on delete set null,
  feature text not null,
  provider text not null,
  model text not null,
  input_units integer not null default 0,
  output_units integer not null default 0,
  succeeded boolean not null,
  created_at timestamptz not null default now()
);
create index ai_usage_merchant_idx on public.ai_usage_logs(merchant_id, created_at desc);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- ---------- Fungsi dan trigger ----------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;

create function public.owns_merchant(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.merchants where id = target and owner_id = auth.uid()
  );
$$;

create function public.merchant_is_public(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.merchants
    where id = target and profile_status = 'approved' and suspended_at is null
  );
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users(id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Lokasi keliling hilang begitu toko ditutup.
create function public.clear_mobile_location() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.type = 'keliling' and old.is_open and not new.is_open then
    delete from public.merchant_locations where merchant_id = new.id;
  end if;
  return new;
end;
$$;
create trigger clear_location_on_close after update of is_open on public.merchants
for each row execute function public.clear_mobile_location();

-- Saat akun pemilik dihapus: toko hilang dari publik dan data pribadinya dihapus.
create function public.close_orphan_merchant() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.owner_id is not null and new.owner_id is null then
    new.is_open := false;
    new.suspended_at := coalesce(new.suspended_at, now());
    delete from public.merchant_locations where merchant_id = new.id;
    delete from public.merchant_private where merchant_id = new.id;
    delete from public.merchant_documents where merchant_id = new.id;
  end if;
  return new;
end;
$$;
create trigger close_orphan_merchant before update on public.merchants
for each row execute function public.close_orphan_merchant();

create function public.nearby_merchants(
  lat double precision, lng double precision, radius_m integer default 1000
) returns table (
  id uuid, name text, type merchant_type, category text,
  latitude double precision, longitude double precision,
  is_approximate boolean, distance_m integer, rating_avg numeric,
  halal_verified boolean, location_updated_at timestamptz
)
language sql stable as $$
  with origin as (
    select st_setsrid(st_makepoint(lng, lat), 4326)::geography as g
  )
  select m.id, m.name, m.type, m.category,
    st_y(l.location::geometry), st_x(l.location::geometry),
    l.is_approximate, round(st_distance(l.location, o.g))::integer,
    m.rating_avg, m.halal_verified, l.updated_at
  from public.merchants m
  join public.merchant_locations l on l.merchant_id = m.id
  cross join origin o
  where m.is_open
    and m.profile_status = 'approved'
    and m.suspended_at is null
    and (m.type <> 'keliling' or l.updated_at > now() - interval '15 minutes')
    and st_dwithin(l.location, o.g, least(greatest(radius_m, 100), 10000))
  order by st_distance(l.location, o.g)
  limit 200;
$$;

-- ---------- Hak akses ----------

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.clear_mobile_location() from public;
revoke execute on function public.close_orphan_merchant() from public;

grant select on public.merchants, public.merchant_locations, public.merchant_hours
  to anon, authenticated;
-- Modal per menu tidak boleh terlihat pembeli.
grant select (id, merchant_id, name, description, category, price, photo_path,
  is_spicy, is_available, archived_at, created_at) on public.menus to anon, authenticated;
grant select (id, merchant_id, rating, body, created_at) on public.reviews to anon, authenticated;

grant select on public.users, public.merchant_private, public.merchant_documents,
  public.ingredients, public.recipes, public.orders, public.order_items,
  public.sales, public.sale_items, public.stock_movements, public.expenses,
  public.favorites, public.notification_areas, public.device_tokens,
  public.reports, public.ai_drafts, public.ai_usage_logs, public.audit_logs
  to authenticated;

grant update (display_name) on public.users to authenticated;
grant insert, update, delete on public.merchant_hours to authenticated;
grant insert (merchant_id, name, description, category, price, packaging_cost, overhead_cost,
  photo_path, is_spicy, is_available) on public.menus to authenticated;
grant update (name, description, category, price, packaging_cost, overhead_cost,
  photo_path, is_spicy, is_available, archived_at) on public.menus to authenticated;
grant insert (merchant_id, name, unit, low_stock_qty) on public.ingredients to authenticated;
grant update (name, low_stock_qty) on public.ingredients to authenticated;
grant insert, delete on public.recipes to authenticated;
grant update (qty) on public.recipes to authenticated;
grant insert (user_id, merchant_id, notify_nearby), update (notify_nearby), delete
  on public.favorites to authenticated;
grant delete on public.notification_areas to authenticated;
grant insert (reporter_id, merchant_id, review_id, reason) on public.reports to authenticated;

-- Biaya kemasan dan produksi hanya tersedia bagi pemilik.
create function public.my_menu_costs(target uuid)
returns table (menu_id uuid, packaging_cost bigint, overhead_cost bigint)
language sql stable security definer set search_path = '' as $$
  select id, packaging_cost, overhead_cost from public.menus
  where merchant_id = target and public.owns_merchant(target);
$$;

-- ---------- RLS ----------

do $$
declare t text;
begin
  foreach t in array array[
    'users','merchants','merchant_private','merchant_documents','merchant_hours',
    'merchant_locations','menus','ingredients','recipes','orders','order_items',
    'sales','sale_items','stock_movements','expenses','reviews','favorites',
    'notification_areas','device_tokens','reports','ai_drafts','ai_usage_logs','audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- Data privat toko: pemilik dan admin boleh membaca.
  foreach t in array array[
    'merchant_private','merchant_documents','ingredients','recipes','sales',
    'stock_movements','expenses','ai_drafts','ai_usage_logs'
  ] loop
    execute format(
      'create policy owner_read on public.%I for select to authenticated
       using (public.owns_merchant(merchant_id) or public.is_admin())', t);
  end loop;

  -- Data yang boleh dikelola langsung oleh pemilik.
  foreach t in array array['merchant_hours','menus','ingredients','recipes'] loop
    execute format(
      'create policy owner_insert on public.%I for insert to authenticated
       with check (public.owns_merchant(merchant_id))', t);
    execute format(
      'create policy owner_update on public.%I for update to authenticated
       using (public.owns_merchant(merchant_id))
       with check (public.owns_merchant(merchant_id))', t);
  end loop;

  foreach t in array array['merchant_hours','recipes'] loop
    execute format(
      'create policy owner_delete on public.%I for delete to authenticated
       using (public.owns_merchant(merchant_id))', t);
  end loop;

  -- Data milik pengguna.
  foreach t in array array['favorites','notification_areas','device_tokens'] loop
    execute format(
      'create policy self_all on public.%I for all to authenticated
       using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end;
$$;

create policy self_read on public.users for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy self_update on public.users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy public_read on public.merchants for select to anon, authenticated
  using ((profile_status = 'approved' and suspended_at is null)
    or owner_id = auth.uid() or public.is_admin());
create policy public_read on public.merchant_locations for select to anon, authenticated
  using (public.merchant_is_public(merchant_id)
    or public.owns_merchant(merchant_id) or public.is_admin());
create policy public_read on public.merchant_hours for select to anon, authenticated
  using (public.merchant_is_public(merchant_id)
    or public.owns_merchant(merchant_id) or public.is_admin());
create policy public_read on public.menus for select to anon, authenticated
  using ((archived_at is null and public.merchant_is_public(merchant_id))
    or public.owns_merchant(merchant_id) or public.is_admin());

create policy participant_read on public.orders for select to authenticated
  using (buyer_id = auth.uid() or public.owns_merchant(merchant_id) or public.is_admin());
create policy participant_read on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy owner_read on public.sale_items for select to authenticated
  using (exists (select 1 from public.sales s where s.id = sale_id));

create policy public_read on public.reviews for select to anon, authenticated
  using ((hidden_at is null and public.merchant_is_public(merchant_id)) or public.is_admin());

create policy own_reports on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());
create policy create_report on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());
create policy admin_read on public.audit_logs for select to authenticated
  using (public.is_admin());
