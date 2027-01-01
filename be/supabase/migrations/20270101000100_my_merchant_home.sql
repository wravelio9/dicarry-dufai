-- Ringkasan Beranda Mitra (M-02, M-05, M-06, M-07) untuk toko milik pengguna yang login.
-- security definer: nama pembeli tidak terbaca lewat RLS, jadi kepemilikan disaring di `m`.
create function public.my_merchant_home() returns jsonb
language sql stable security definer set search_path = '' as $$
  with m as (
    -- shortcut: hanya toko pertama, tambah parameter saat satu akun boleh punya beberapa toko
    select me.*, u.display_name as owner_name, (now() at time zone me.timezone)::date as today
    from public.merchants me
    join public.users u on u.id = me.owner_id
    where me.owner_id = auth.uid()
    order by me.created_at, me.id
    limit 1
  ),
  days as (
    select d.day::date as day,
      d.day at time zone m.timezone as starts_at,
      (d.day + interval '1 day') at time zone m.timezone as ends_at,
      m.id as merchant_id
    from m, generate_series((m.today - 6)::timestamp, m.today::timestamp, interval '1 day') as d(day)
  ),
  daily as (
    select d.day, s.revenue, s.cogs_complete,
      -- PRD bagian 5: omzet - HPP terjual - bahan terbuang - biaya lain
      s.revenue - s.cogs - w.waste - e.expenses as profit
    from days d
    cross join lateral (
      select coalesce(sum(total), 0)::bigint as revenue,
        coalesce(sum(cogs_total), 0)::bigint as cogs,
        coalesce(bool_and(sales.cogs_complete), true) as cogs_complete
      from public.sales
      where merchant_id = d.merchant_id and voided_at is null
        and sold_at >= d.starts_at and sold_at < d.ends_at
    ) s
    cross join lateral (
      select coalesce(round(sum(coalesce(sm.total_cost, -sm.qty_change * i.avg_unit_cost))), 0)::bigint as waste
      from public.stock_movements sm
      join public.ingredients i on i.id = sm.ingredient_id
      where sm.merchant_id = d.merchant_id and sm.reason = 'terbuang'
        and sm.occurred_at >= d.starts_at and sm.occurred_at < d.ends_at
    ) w
    cross join lateral (
      select coalesce(sum(amount), 0)::bigint as expenses
      from public.expenses
      where merchant_id = d.merchant_id
        and occurred_at >= d.starts_at and occurred_at < d.ends_at
    ) e
  ),
  pending as (
    select o.id, o.total, o.expires_at,
      -- Nomor antrean harian (A-07) dihitung dari urutan masuk supaya tidak perlu kolom baru.
      'A-' || (select to_char(count(*), 'FM9900') from public.orders p
        where p.merchant_id = o.merchant_id
          and (p.created_at at time zone m.timezone)::date = (o.created_at at time zone m.timezone)::date
          and (p.created_at, p.id) <= (o.created_at, o.id)) as code,
      coalesce(u.display_name, 'Pembeli') as buyer_name,
      (select string_agg(i.qty || ' ' || i.menu_name, ', ' order by i.unit_price desc, i.menu_name)
       from public.order_items i where i.order_id = o.id) as items
    from public.orders o
    join m on m.id = o.merchant_id
    left join public.users u on u.id = o.buyer_id
    where o.status = 'menunggu' and o.expires_at > now()
  )
  select jsonb_build_object(
    'merchant', jsonb_build_object(
      'id', m.id, 'name', m.name, 'owner_name', m.owner_name, 'is_open', m.is_open,
      -- Syarat yang sama dengan nearby_merchants: benar hanya jika pembeli bisa melihatnya.
      'on_map', m.is_open and m.profile_status = 'approved' and m.suspended_at is null and exists (
        select 1 from public.merchant_locations l
        where l.merchant_id = m.id
          and (m.type <> 'keliling' or l.updated_at > now() - interval '15 minutes'))
    ),
    'days', (select jsonb_agg(to_jsonb(daily) order by day) from daily),
    'orders', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'code', code, 'buyer_name', buyer_name, 'items', items, 'total', total,
        -- Sisa detik dari jam server, karena jam HP bisa salah.
        'expires_in', floor(extract(epoch from expires_at - now()))::integer
      ) order by expires_at, id), '[]') from pending),
    'low_stock', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'name', name, 'qty', stock_qty, 'unit', unit) order by name), '[]')
      from public.ingredients
      where merchant_id = m.id and stock_qty <= low_stock_qty),
    'menus_without_recipe', (select count(*) from public.menus me
      where me.merchant_id = m.id and me.archived_at is null
        and not exists (select 1 from public.recipes r where r.menu_id = me.id))
  )
  from m;
$$;

revoke execute on function public.my_merchant_home() from public, anon;
grant execute on function public.my_merchant_home() to authenticated;
