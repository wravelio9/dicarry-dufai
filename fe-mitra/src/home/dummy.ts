import type { Home } from './api';

// Data sementara, dipakai selama EXPO_PUBLIC_SUPABASE_URL belum diisi.
const PROFITS = [143000, 151000, 172000, 197000, 159000, 164000, 184000];
const REVENUES = [361000, 382000, 434000, 498000, 402000, 414000, 465000];
const ORDERS = [
  { id: '7', code: 'A-07', buyer_name: 'Raka', items: '2 Ayam geprek, 1 Es teh', total: 34000, expires_in: 112 },
  { id: '8', code: 'A-08', buyer_name: 'Dewi', items: '1 Geprek telur', total: 12000, expires_in: 185 },
  { id: '9', code: 'A-09', buyer_name: 'Bima', items: '1 Ayam geprek, 1 Es teh', total: 19000, expires_in: 240 },
  { id: '10', code: 'A-10', buyer_name: 'Sari', items: '3 Ayam geprek', total: 45000, expires_in: 290 },
];

/** null = toko tutup. Hitung mundur pesanan dimulai setiap kali toko dibuka. */
let openedAt: number | null = null;

export function setDummyOpen(isOpen: boolean) {
  openedAt = isOpen ? Date.now() : null;
}

export function dummyHome(): Home {
  const now = Date.now();
  const localNow = now - new Date(now).getTimezoneOffset() * 60_000;
  const elapsed = openedAt === null ? 0 : Math.floor((now - openedAt) / 1000);
  return {
    merchant: { id: 'dummy', name: 'Geprek Bu Rini', owner_name: 'Bu Rini', is_open: openedAt !== null, on_map: openedAt !== null },
    days: PROFITS.map((profit, i) => ({
      day: new Date(localNow - (6 - i) * 86_400_000).toISOString().slice(0, 10),
      revenue: REVENUES[i],
      profit,
      cogs_complete: false,
    })),
    orders: ORDERS.map((o) => ({ ...o, expires_in: o.expires_in - elapsed })).filter((o) => o.expires_in > 0),
    low_stock: [{ id: 'cabai', name: 'Cabai', qty: 200, unit: 'g' }],
    menus_without_recipe: 2,
  };
}
