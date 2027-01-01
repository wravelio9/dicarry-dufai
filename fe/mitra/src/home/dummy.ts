import { itemsText, orderTotal, ordersNow, resetOrders } from '@/orders/store';
import { DAYS } from '@/report/data';
import { isLow } from '@/stock/movement';
import { ingredientsNow, menusWithoutRecipe } from '@/stock/store';
import type { Home } from './api';

// Data sementara, dipakai selama EXPO_PUBLIC_SUPABASE_URL belum diisi.
let isOpen = false;

/** Membuka toko mengulang pesanan contoh dari awal. */
export function setDummyOpen(open: boolean) {
  isOpen = open;
  if (open) resetOrders();
}

export function dummyHome(): Home {
  const now = Date.now();
  return {
    merchant: { id: 'dummy', name: 'Geprek Bu Rini', owner_name: 'Bu Rini', is_open: isOpen, on_map: isOpen },
    days: DAYS.map((d) => ({ ...d, cogs_complete: false })),
    orders: ordersNow().filter((o) => o.status === 'menunggu').map((o) => ({
      id: o.id,
      code: o.code,
      buyer_name: o.buyer,
      items: itemsText(o),
      total: orderTotal(o),
      expires_in: Math.ceil((o.deadline! - now) / 1000),
    })),
    low_stock: ingredientsNow().filter(isLow).map((i) => ({ id: i.id, name: i.name, qty: i.stock, unit: i.unit })),
    menus_without_recipe: menusWithoutRecipe(),
  };
}
