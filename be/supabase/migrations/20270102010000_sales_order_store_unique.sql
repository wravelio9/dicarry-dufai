alter table public.sales
  add constraint sales_order_store_key unique (order_id, store_id);
