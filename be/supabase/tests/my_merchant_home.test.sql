begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- Toko uji sendiri di WIT (UTC+9), supaya tidak bergantung pada angka seed.
insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'pemilik@uji.test'),
  ('10000000-0000-4000-8000-000000000002', 'pembeli@uji.test');
update public.users set display_name = 'Tono' where id = '10000000-0000-4000-8000-000000000002';
insert into public.merchants (id, owner_id, name, type, category, timezone, profile_status) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
    'Toko Uji', 'keliling', 'Uji', 'Asia/Jayapura', 'approved');
insert into public.ingredients (id, merchant_id, name, unit, stock_qty, avg_unit_cost, low_stock_qty) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Gula', 'g', 100, 2, 100),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'Garam', 'g', -5, 2, null);

create temp table t as select date_trunc('day', now() at time zone 'Asia/Jayapura') at time zone 'Asia/Jayapura' as midnight;
insert into public.sales (id, merchant_id, payment, total, cogs_total, cogs_complete, sold_at, voided_at, void_reason)
select gen_random_uuid(), '20000000-0000-4000-8000-000000000001', 'tunai', total, cogs, true, midnight + at, void, reason
from t, (values
  (100000, 40000, interval '0', null::timestamptz, null),
  (70000, 30000, interval '-1 second', null, null),
  (999000, 0, interval '0', now(), 'salah input')
) as v(total, cogs, at, void, reason);
-- Tanpa total_cost: 10 g x Rp2 = Rp20.
insert into public.stock_movements (id, merchant_id, ingredient_id, reason, qty_change) values
  (gen_random_uuid(), '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'terbuang', -10);
insert into public.expenses (id, merchant_id, category, amount) values
  (gen_random_uuid(), '20000000-0000-4000-8000-000000000001', 'Uji', 5000);
insert into public.orders (id, merchant_id, buyer_id, client_key, status, total, expires_at) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000002', gen_random_uuid(), 'menunggu', 7000, now() + interval '90 seconds'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000002', gen_random_uuid(), 'menunggu', 8000, now() - interval '1 second');
insert into public.order_items (order_id, menu_name, qty, unit_price) values
  ('40000000-0000-4000-8000-000000000001', 'Batagor', 2, 3500);

select throws_ok('set local role anon; select public.my_merchant_home()', '42501', null, 'anonim ditolak');

set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}';
create temp table h as select public.my_merchant_home() as j;

select is(j #>> '{merchant,name}', 'Toko Uji', 'hanya toko milik sendiri') from h;
select is(j #>> '{merchant,is_open}', 'false', 'toko baru berstatus tutup') from h;
select is(jsonb_array_length(j -> 'days'), 7, 'tujuh hari') from h;
select is((j #>> '{days,6,revenue}')::int, 100000, 'omzet hari ini tanpa transaksi batal') from h;
select is((j #>> '{days,6,profit}')::int, 54980, 'laba = omzet - HPP - terbuang - biaya') from h;
select is((j #>> '{days,5,profit}')::int, 40000, 'batas hari memakai zona waktu toko') from h;
select is(j -> 'orders', jsonb_build_array(jsonb_build_object(
  'id', '40000000-0000-4000-8000-000000000001', 'code', 'A-01', 'buyer_name', 'Tono',
  'items', '2 Batagor', 'total', 7000, 'expires_in', 90)), 'pesanan kedaluwarsa tidak tampil') from h;
select is(j -> 'low_stock' -> 0 ->> 'name', 'Gula', 'stok tepat di batas ikut diperingatkan') from h;
select is(jsonb_array_length(j -> 'low_stock'), 1, 'bahan tanpa batas tidak diperingatkan') from h;

-- Penjual keliling: buka saja belum berarti tampil di peta.
reset role;
update public.merchants set is_open = true where id = '20000000-0000-4000-8000-000000000001';
select is(public.my_merchant_home() #>> '{merchant,on_map}', 'false', 'keliling tanpa lokasi tidak di peta');
insert into public.merchant_locations (merchant_id, location) values ('20000000-0000-4000-8000-000000000001', 'point(140.7 -2.5)');
select is(public.my_merchant_home() #>> '{merchant,on_map}', 'true', 'keliling dengan lokasi baru ada di peta');

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}';
select is(public.my_merchant_home(), null, 'pembeli tidak mendapat data toko');

select * from finish();
rollback;
