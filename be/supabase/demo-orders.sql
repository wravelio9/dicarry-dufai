-- Pesanan contoh A-07 sampai A-10. Pesanan kedaluwarsa setelah 5 menit,
-- jadi jalankan ulang (`npm run demo:orders`) untuk menyegarkannya.
-- Satu blok DO karena `supabase db query` hanya menerima satu perintah.
do $$ begin
with v(n, buyer, status, total, seconds_left) as (values
  (1, 11, 'selesai', 15000, 0), (2, 12, 'selesai', 12000, 0), (3, 13, 'selesai', 15000, 0),
  (4, 14, 'selesai', 19000, 0), (5, 11, 'selesai', 30000, 0), (6, 12, 'selesai', 15000, 0),
  (7, 11, 'menunggu', 34000, 112), (8, 12, 'menunggu', 12000, 185),
  (9, 13, 'menunggu', 19000, 240), (10, 14, 'menunggu', 45000, 290)
)
insert into public.orders (id, client_key, merchant_id, buyer_id, status, total, created_at, expires_at)
select ('e0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  ('e0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
  'b0000000-0000-4000-8000-000000000001',
  ('a0000000-0000-4000-8000-' || lpad(buyer::text, 12, '0'))::uuid,
  status::public.order_status, total,
  case when status = 'menunggu' then now() + n * interval '1 millisecond'
    else date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta' + n * interval '1 millisecond' end,
  now() + seconds_left * interval '1 second'
from v
on conflict (id) do update set status = excluded.status,
  created_at = excluded.created_at, expires_at = excluded.expires_at;

insert into public.order_items (id, order_id, menu_id, menu_name, qty, unit_price)
select ('f0000000-0000-4000-8000-' || lpad(row_number() over ()::text, 12, '0'))::uuid,
  ('e0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid, m.id, m.name, qty, m.price
from (values
  (7, 'Ayam geprek', 2), (7, 'Es teh', 1), (8, 'Geprek telur', 1),
  (9, 'Ayam geprek', 1), (9, 'Es teh', 1), (10, 'Ayam geprek', 3)
) as v(n, menu, qty)
join public.menus m on m.name = v.menu and m.merchant_id = 'b0000000-0000-4000-8000-000000000001'
on conflict (id) do nothing;
end $$;
