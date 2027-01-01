-- Data contoh untuk pengembangan lokal. Hanya dijalankan oleh `supabase db reset`.
-- Login: rini@contoh.test atau asep@contoh.test, kata sandi geprek123.

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', id::uuid, 'authenticated', 'authenticated', email,
  extensions.crypt('geprek123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001', 'rini@contoh.test'),
  ('a0000000-0000-4000-8000-000000000002', 'asep@contoh.test'),
  ('a0000000-0000-4000-8000-000000000011', 'raka@contoh.test'),
  ('a0000000-0000-4000-8000-000000000012', 'dewi@contoh.test'),
  ('a0000000-0000-4000-8000-000000000013', 'bima@contoh.test'),
  ('a0000000-0000-4000-8000-000000000014', 'sari@contoh.test')
) as v(id, email);

insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now()
from auth.users;

update public.users u set display_name = v.name, role = v.role::public.user_role
from (values
  ('rini@contoh.test', 'Bu Rini', 'merchant'), ('asep@contoh.test', 'Mang Asep', 'merchant'),
  ('raka@contoh.test', 'Raka', 'buyer'), ('dewi@contoh.test', 'Dewi', 'buyer'),
  ('bima@contoh.test', 'Bima', 'buyer'), ('sari@contoh.test', 'Sari', 'buyer')
) as v(email, name, role)
join auth.users a on a.email = v.email
where u.id = a.id;

-- is_open memakai default false: Beranda dimulai dari "Toko tutup".
insert into public.merchants (id, owner_id, name, type, category, profile_status) values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
    'Geprek Bu Rini', 'booth', 'Ayam', 'approved'),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
    'Batagor Mang Asep', 'keliling', 'Gorengan', 'approved');
insert into public.merchant_locations (merchant_id, location) values
  ('b0000000-0000-4000-8000-000000000001', 'point(106.7816 -6.2019)');

insert into public.menus (id, merchant_id, name, price)
select id::uuid, 'b0000000-0000-4000-8000-000000000001', name, price
from (values
  ('c0000000-0000-4000-8000-000000000001', 'Ayam geprek', 15000),
  ('c0000000-0000-4000-8000-000000000002', 'Geprek telur', 12000),
  ('c0000000-0000-4000-8000-000000000003', 'Es teh', 4000),
  ('c0000000-0000-4000-8000-000000000004', 'Nasi putih', 5000)
) as v(id, name, price);

insert into public.ingredients (id, merchant_id, name, unit, stock_qty, avg_unit_cost, low_stock_qty)
select id::uuid, 'b0000000-0000-4000-8000-000000000001', name, unit::public.base_unit, stock, cost, low
from (values
  ('d0000000-0000-4000-8000-000000000001', 'Cabai', 'g', 200, 60, 500),
  ('d0000000-0000-4000-8000-000000000002', 'Ayam', 'g', 5000, 38, 1000),
  ('d0000000-0000-4000-8000-000000000003', 'Telur', 'pcs', 30, 2000, 10)
) as v(id, name, unit, stock, cost, low);

insert into public.recipes (merchant_id, menu_id, ingredient_id, qty)
select 'b0000000-0000-4000-8000-000000000001', menu::uuid, ingredient::uuid, qty
from (values
  ('c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 20),
  ('c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002', 150),
  ('c0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000003', 1)
) as v(menu, ingredient, qty);

-- Satu penjualan gabungan per hari sudah cukup untuk grafik 7 hari.
insert into public.sales (id, merchant_id, payment, total, cogs_total, sold_at)
select gen_random_uuid(), 'b0000000-0000-4000-8000-000000000001', 'tunai', total, cogs,
  (date_trunc('day', now() at time zone 'Asia/Jakarta') - ago * interval '1 day') at time zone 'Asia/Jakarta'
from (values
  (6, 361000, 218000), (5, 382000, 231000), (4, 434000, 262000), (3, 498000, 301000),
  (2, 402000, 243000), (1, 414000, 250000), (0, 465000, 265000)
) as v(ago, total, cogs);

-- Untung hari ini: 465.000 - 265.000 - 6.000 (terbuang) - 10.000 (biaya) = 184.000
insert into public.stock_movements (id, merchant_id, ingredient_id, reason, qty_change, total_cost) values
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000001',
    'd0000000-0000-4000-8000-000000000001', 'terbuang', -100, 6000);
insert into public.expenses (id, merchant_id, category, amount) values
  (gen_random_uuid(), 'b0000000-0000-4000-8000-000000000001', 'Parkir', 10000);
