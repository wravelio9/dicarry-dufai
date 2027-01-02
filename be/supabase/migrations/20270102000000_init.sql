-- JajanRadar: skema awal.
-- Uang memakai bigint rupiah. Jumlah bahan memakai satuan dasar g, ml, atau buah.
-- Semua akses data lewat backend. RLS aktif tanpa policy, jadi klien tidak bisa membuka tabel langsung.

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;

-- ---------- Tipe ----------

create type user_role as enum ('pengguna', 'admin');
create type store_type as enum ('keliling', 'booth', 'warung', 'rumahan');
create type verification_status as enum ('menunggu', 'perlu_perbaikan', 'disetujui', 'ditolak');
create type document_kind as enum ('ktp', 'foto_toko', 'sertifikat_halal');
create type base_unit as enum ('g', 'ml', 'buah');
create type order_status as enum (
  'menunggu_konfirmasi', 'menunggu_pembayaran', 'dibayar', 'dibuat', 'siap', 'selesai',
  'ditolak', 'dibatalkan', 'kedaluwarsa', 'hangus', 'dikembalikan'
);
create type payment_method as enum ('tunai', 'qris', 'gopay');
create type payment_status as enum ('menunggu', 'berhasil', 'kedaluwarsa', 'gagal');
create type refund_reason as enum ('bayar_terlambat', 'pesanan_bermasalah');
create type refund_status as enum ('diproses', 'berhasil', 'gagal');
create type record_source as enum ('kasir', 'aplikasi', 'manual', 'suara', 'foto');
create type waste_reason as enum ('busuk', 'gosong', 'tumpah', 'sisa', 'lainnya');
create type expense_category as enum ('transportasi', 'gas_listrik', 'sewa', 'gaji', 'kemasan', 'lainnya');
create type stock_reason as enum ('pembelian', 'penjualan', 'terbuang', 'koreksi', 'pembatalan');
create type draft_kind as enum ('nota', 'suara');
create type draft_status as enum ('diproses', 'menunggu_konfirmasi', 'dikonfirmasi', 'dibatalkan', 'gagal');
create type agent_trigger as enum ('belanja_baru', 'pertanyaan', 'selesai_jualan', 'cek_hasil');
create type agent_run_status as enum ('berjalan', 'selesai', 'gagal');
create type suggestion_status as enum ('menunggu', 'disetujui', 'ditunda', 'kedaluwarsa');
create type price_option as enum ('tahan', 'naikkan_harga', 'kurangi_isi');
create type complaint_kind as enum ('toko', 'ulasan', 'pesanan');
create type complaint_action as enum (
  'diabaikan', 'toko_diperingatkan', 'toko_ditutup', 'ulasan_disembunyikan', 'uang_dikembalikan'
);
create type payout_status as enum ('diproses', 'berhasil', 'gagal');

-- ---------- Pengguna ----------

-- id sama dengan id di Supabase Auth. Tanpa foreign key supaya Prisma cukup membaca schema public.
create table public.profiles (
  id uuid primary key,
  display_name text not null default 'Pengguna' check (char_length(display_name) between 1 and 80),
  role user_role not null default 'pengguna',
  notifications_enabled boolean not null default true,
  nearby_enabled boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  token text not null unique,
  app text not null check (app in ('mitra', 'pembeli')),
  updated_at timestamptz not null default now()
);
create index devices_user_idx on public.devices(user_id);

-- Titik pilihan pembeli, bukan lokasi langsung. Dibulatkan sebelum disimpan.
create table public.notification_areas (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  area extensions.geography(point, 4326) not null,
  radius_m integer not null default 500 check (radius_m between 200 and 2000),
  created_at timestamptz not null default now()
);

-- ---------- Toko ----------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null check (char_length(name) between 2 and 100),
  type store_type not null,
  category_id uuid not null references public.categories(id),
  description text,
  photo_path text,
  address text,
  exact_location extensions.geography(point, 4326),
  timezone text not null default 'Asia/Jakarta'
    check (timezone in ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura')),
  target_margin numeric(4,3) not null default 0.400 check (target_margin >= 0 and target_margin < 1),
  is_open boolean not null default false,
  verification_status verification_status not null default 'menunggu',
  verification_note text,
  halal_verified boolean not null default false,
  rating_avg numeric(3,2) not null default 0,
  rating_count integer not null default 0,
  warning_count integer not null default 0,
  suspended_until timestamptz,
  created_at timestamptz not null default now(),
  unique (owner_id)
);

create table public.store_documents (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  kind document_kind not null,
  file_path text not null,
  status verification_status not null default 'menunggu',
  note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (store_id, kind)
);

create table public.store_hours (
  store_id uuid not null references public.stores(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  primary key (store_id, weekday)
);

-- Titik yang dilihat pembeli. Usaha rumahan memakai titik perkiraan.
create table public.store_locations (
  store_id uuid primary key references public.stores(id) on delete cascade,
  location extensions.geography(point, 4326) not null,
  is_approximate boolean not null default false,
  updated_at timestamptz not null default now()
);
create index store_locations_geo_idx on public.store_locations using gist(location);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, store_id)
);

-- ---------- Menu, bahan, dan resep ----------

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text,
  price bigint not null check (price >= 0),
  packaging_cost bigint not null default 0 check (packaging_cost >= 0),
  overhead_cost bigint not null default 0 check (overhead_cost >= 0),
  photo_path text,
  portions_left integer not null default 0 check (portions_left >= 0),
  low_portion_limit integer not null default 3 check (low_portion_limit >= 0),
  low_notified_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, store_id)
);
create index menus_store_idx on public.menus(store_id) where archived_at is null;

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  unit base_unit not null,
  stock_qty numeric(14,3) not null default 0,
  avg_unit_cost numeric(14,4) not null default 0 check (avg_unit_cost >= 0),
  low_stock_qty numeric(14,3) check (low_stock_qty >= 0),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, store_id)
);
create unique index ingredients_name_idx on public.ingredients(store_id, lower(name)) where archived_at is null;

create table public.recipes (
  store_id uuid not null,
  menu_id uuid not null,
  ingredient_id uuid not null,
  qty numeric(14,3) not null check (qty > 0),
  primary key (menu_id, ingredient_id),
  foreign key (menu_id, store_id) references public.menus(id, store_id) on delete cascade,
  foreign key (ingredient_id, store_id) references public.ingredients(id, store_id)
);
create index recipes_ingredient_idx on public.recipes(ingredient_id);

-- ---------- Pesanan dan pembayaran ----------

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references public.profiles(id) on delete set null,
  store_id uuid not null references public.stores(id),
  client_key uuid not null,
  status order_status not null default 'menunggu_konfirmasi',
  total bigint not null check (total >= 0),
  note text check (char_length(note) <= 300),
  status_reason text,
  pickup_code text check (pickup_code ~ '^[0-9]{4}$'),
  accept_deadline timestamptz not null,
  payment_deadline timestamptz,
  pickup_deadline timestamptz,
  accepted_at timestamptz,
  paid_at timestamptz,
  ready_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (buyer_id, client_key),
  unique (id, store_id)
);
create index orders_store_idx on public.orders(store_id, status, created_at desc);
create index orders_buyer_idx on public.orders(buyer_id, created_at desc);
create index orders_accept_idx on public.orders(accept_deadline) where status = 'menunggu_konfirmasi';
create index orders_payment_idx on public.orders(payment_deadline) where status = 'menunggu_pembayaran';
create index orders_pickup_idx on public.orders(pickup_deadline) where status = 'siap';

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_id uuid references public.menus(id) on delete set null,
  menu_name text not null,
  qty integer not null check (qty between 1 and 100),
  unit_price bigint not null check (unit_price >= 0)
);
create index order_items_order_idx on public.order_items(order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  provider text not null default 'midtrans',
  provider_order_id text not null unique,
  provider_transaction_id text,
  method payment_method not null check (method in ('qris', 'gopay')),
  amount bigint not null check (amount > 0),
  status payment_status not null default 'menunggu',
  instructions jsonb not null default '{}',
  expires_at timestamptz not null,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index payments_order_idx on public.payments(order_id);
create unique index payments_one_success_idx on public.payments(order_id) where status = 'berhasil';

-- Mencegah webhook yang sama diproses dua kali.
create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_key text not null,
  payload jsonb not null,
  processed_at timestamptz,
  received_at timestamptz not null default now(),
  unique (provider, event_key)
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null unique references public.payments(id),
  reason refund_reason not null,
  amount bigint not null check (amount > 0),
  status refund_status not null default 'diproses',
  provider_refund_id text,
  failure_note text,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index refunds_failed_idx on public.refunds(created_at) where status = 'gagal';

-- ---------- Draf AI ----------

create table public.ai_drafts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  kind draft_kind not null,
  status draft_status not null default 'diproses',
  file_path text,
  transcript text,
  items jsonb not null default '[]',
  summary text,
  version integer not null default 1,
  confirmed_by uuid references public.profiles(id) on delete set null,
  confirmed_at timestamptz,
  expires_at timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now(),
  check ((status = 'dikonfirmasi') = (confirmed_at is not null)),
  unique (id, store_id)
);
create index ai_drafts_store_idx on public.ai_drafts(store_id, created_at desc);

-- ---------- Pencatatan ----------

create table public.business_days (
  store_id uuid not null references public.stores(id) on delete cascade,
  business_date date not null,
  closed_at timestamptz,
  closed_automatically boolean not null default false,
  primary key (store_id, business_date)
);

create table public.sales (
  id uuid primary key,
  store_id uuid not null references public.stores(id),
  order_id uuid unique,
  draft_id uuid,
  source record_source not null check (source in ('kasir', 'aplikasi', 'suara')),
  payment payment_method not null,
  total bigint not null check (total >= 0),
  cogs_total bigint not null default 0 check (cogs_total >= 0),
  cogs_complete boolean not null default false,
  business_date date not null,
  sold_at timestamptz not null default now(),
  voided_at timestamptz,
  void_reason text,
  foreign key (order_id, store_id) references public.orders(id, store_id),
  foreign key (draft_id, store_id) references public.ai_drafts(id, store_id),
  check ((source = 'aplikasi') = (order_id is not null)),
  check ((source = 'suara') = (draft_id is not null)),
  check (voided_at is null or void_reason is not null)
);
create index sales_store_date_idx on public.sales(store_id, business_date desc);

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
create index sale_items_menu_idx on public.sale_items(menu_id);

create table public.purchases (
  id uuid primary key,
  store_id uuid not null references public.stores(id),
  ingredient_id uuid not null,
  draft_id uuid,
  source record_source not null check (source in ('manual', 'suara', 'foto')),
  qty numeric(14,3) not null check (qty > 0),
  total_cost bigint not null check (total_cost >= 0),
  unit_cost numeric(14,4) not null check (unit_cost >= 0),
  previous_unit_cost numeric(14,4) check (previous_unit_cost >= 0),
  business_date date not null,
  purchased_at timestamptz not null default now(),
  foreign key (ingredient_id, store_id) references public.ingredients(id, store_id),
  foreign key (draft_id, store_id) references public.ai_drafts(id, store_id),
  check ((source in ('suara', 'foto')) = (draft_id is not null))
);
create index purchases_ingredient_idx on public.purchases(ingredient_id, purchased_at desc);
create index purchases_store_date_idx on public.purchases(store_id, business_date desc);

create table public.waste_records (
  id uuid primary key,
  store_id uuid not null references public.stores(id),
  ingredient_id uuid,
  menu_id uuid,
  draft_id uuid,
  source record_source not null check (source in ('manual', 'suara', 'foto')),
  qty numeric(14,3) not null check (qty > 0),
  reason waste_reason not null,
  loss_amount bigint not null check (loss_amount >= 0),
  business_date date not null,
  occurred_at timestamptz not null default now(),
  foreign key (ingredient_id, store_id) references public.ingredients(id, store_id),
  foreign key (menu_id, store_id) references public.menus(id, store_id),
  foreign key (draft_id, store_id) references public.ai_drafts(id, store_id),
  check (num_nonnulls(ingredient_id, menu_id) = 1),
  check ((source in ('suara', 'foto')) = (draft_id is not null))
);
create index waste_store_date_idx on public.waste_records(store_id, business_date desc);

create table public.expenses (
  id uuid primary key,
  store_id uuid not null references public.stores(id),
  draft_id uuid,
  source record_source not null check (source in ('manual', 'suara', 'foto')),
  category expense_category not null,
  description text not null check (char_length(description) between 1 and 200),
  amount bigint not null check (amount > 0),
  business_date date not null,
  occurred_at timestamptz not null default now(),
  foreign key (draft_id, store_id) references public.ai_drafts(id, store_id),
  check ((source in ('suara', 'foto')) = (draft_id is not null))
);
create index expenses_store_date_idx on public.expenses(store_id, business_date desc);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  ingredient_id uuid not null,
  reason stock_reason not null,
  qty_change numeric(14,3) not null check (qty_change <> 0),
  sale_id uuid references public.sales(id),
  purchase_id uuid references public.purchases(id),
  waste_id uuid references public.waste_records(id),
  occurred_at timestamptz not null default now(),
  foreign key (ingredient_id, store_id) references public.ingredients(id, store_id)
);
create index stock_movements_ingredient_idx on public.stock_movements(ingredient_id, occurred_at desc);

-- Catatan dari suara atau foto ditolak kalau drafnya belum dikonfirmasi penjual.
create function public.require_confirmed_draft() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.draft_id is not null and not exists (
    select 1 from public.ai_drafts where id = new.draft_id and status = 'dikonfirmasi'
  ) then
    raise exception 'DRAFT_NOT_CONFIRMED' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger sales_draft_confirmed before insert or update of draft_id on public.sales
for each row execute function public.require_confirmed_draft();
create trigger purchases_draft_confirmed before insert or update of draft_id on public.purchases
for each row execute function public.require_confirmed_draft();
create trigger waste_draft_confirmed before insert or update of draft_id on public.waste_records
for each row execute function public.require_confirmed_draft();
create trigger expenses_draft_confirmed before insert or update of draft_id on public.expenses
for each row execute function public.require_confirmed_draft();

-- ---------- Agent ----------

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  trigger agent_trigger not null,
  status agent_run_status not null default 'berjalan',
  question text check (char_length(question) <= 500),
  answer text,
  steps jsonb not null default '[]',
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index agent_runs_store_idx on public.agent_runs(store_id, started_at desc);

create table public.agent_suggestions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  run_id uuid not null references public.agent_runs(id) on delete cascade,
  menu_id uuid not null,
  status suggestion_status not null default 'menunggu',
  recommended_option price_option not null,
  chosen_option price_option,
  options jsonb not null,
  reason text not null,
  decided_at timestamptz,
  review_at timestamptz,
  result jsonb,
  created_at timestamptz not null default now(),
  foreign key (menu_id, store_id) references public.menus(id, store_id) on delete cascade,
  check (status <> 'disetujui' or (chosen_option is not null and decided_at is not null))
);
create index agent_suggestions_store_idx on public.agent_suggestions(store_id, created_at desc);
create index agent_suggestions_review_idx on public.agent_suggestions(review_at)
  where status = 'disetujui' and result is null;

create table public.menu_price_changes (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  suggestion_id uuid references public.agent_suggestions(id) on delete set null,
  old_price bigint not null check (old_price >= 0),
  new_price bigint not null check (new_price >= 0),
  changed_at timestamptz not null default now()
);
create index menu_price_changes_menu_idx on public.menu_price_changes(menu_id, changed_at desc);

create table public.ai_usage_logs (
  id bigint generated always as identity primary key,
  store_id uuid references public.stores(id) on delete set null,
  feature text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  succeeded boolean not null,
  created_at timestamptz not null default now()
);
create index ai_usage_store_idx on public.ai_usage_logs(store_id, created_at desc);

-- ---------- Ulasan dan laporan pembeli ----------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id),
  store_id uuid not null references public.stores(id) on delete cascade,
  buyer_id uuid references public.profiles(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);
create index reviews_store_idx on public.reviews(store_id, created_at desc);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  kind complaint_kind not null,
  reporter_id uuid references public.profiles(id) on delete set null,
  store_id uuid not null references public.stores(id) on delete cascade,
  review_id uuid references public.reviews(id) on delete cascade,
  order_id uuid references public.orders(id),
  reason text not null check (char_length(reason) between 3 and 500),
  action complaint_action,
  resolution_note text,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  check ((kind = 'ulasan') = (review_id is not null)),
  check ((kind = 'pesanan') = (order_id is not null)),
  check ((action is null) = (resolved_at is null))
);
create index complaints_open_idx on public.complaints(created_at) where resolved_at is null;
create unique index complaints_open_order_idx on public.complaints(order_id) where resolved_at is null;

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid not null,
  reason text,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs(created_at desc);

-- ---------- Saldo penjual ----------
-- Saat demo, saldo hanya simulasi. Pencairan asli dipakai setelah pindah ke layanan sub-akun.

create table public.store_payout_accounts (
  store_id uuid primary key references public.stores(id) on delete cascade,
  provider text not null,
  provider_account_id text not null,
  status verification_status not null default 'menunggu',
  created_at timestamptz not null default now(),
  unique (provider, provider_account_id)
);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  amount bigint not null check (amount > 0),
  status payout_status not null default 'diproses',
  provider_payout_id text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index payouts_store_idx on public.payouts(store_id, created_at desc);

create table public.balance_entries (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  order_id uuid references public.orders(id),
  payout_id uuid references public.payouts(id),
  amount bigint not null check (amount <> 0),
  created_at timestamptz not null default now(),
  check (num_nonnulls(order_id, payout_id) = 1)
);
create index balance_entries_store_idx on public.balance_entries(store_id, created_at desc);

-- ---------- Keamanan ----------

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on function public.require_confirmed_draft() from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- ---------- Data awal ----------

insert into public.categories (name, sort_order) values
  ('Makanan berat', 1), ('Gorengan', 2), ('Mi dan bakso', 3),
  ('Jajanan manis', 4), ('Minuman', 5), ('Lainnya', 6);
