import { useSyncExternalStore } from 'react';

import { menusNow, type Line } from '@/cashier/menus';
import { sell } from '@/stock/store';

// Data dummy di memori. Nama status mengikuti docs/schema.sql, kecuali
// `menunggu_bayar` yang baru ada di mockup R9 dan belum ada di skema.
export type Status =
  | 'menunggu' | 'menunggu_bayar' | 'diterima' | 'diproses' | 'siap'
  | 'selesai' | 'ditolak' | 'kedaluwarsa' | 'tidak_diambil';

export type Order = {
  id: string;
  code: string;
  buyer: string;
  lines: Line[];
  note?: string;
  status: Status;
  /** Batas waktu konfirmasi atau pembayaran. */
  deadline?: number;
  /** Simulasi: kapan pembeli membayar. Kosong = tidak pernah. */
  paysAt?: number;
  paidAt?: number;
  startedAt?: number;
  reason?: string;
};

const NEXT: Record<Status, Status[]> = {
  menunggu: ['menunggu_bayar', 'ditolak', 'kedaluwarsa'],
  menunggu_bayar: ['diterima', 'kedaluwarsa'],
  diterima: ['diproses'],
  diproses: ['siap'],
  siap: ['selesai', 'tidak_diambil'],
  selesai: [],
  ditolak: [],
  kedaluwarsa: [],
  tidak_diambil: [],
};

const PAY_LIMIT = 120_000;
const DUMMY_PAY_DELAY = 10_000;

const line = (id: string, qty: number): Line => ({ ...menusNow().find((m) => m.id === id)!, qty });

function seed(now: number): Order[] {
  const sec = (n: number) => now + n * 1000;
  const order = (n: number, buyer: string, status: Status, lines: Line[], rest: Partial<Order> = {}): Order =>
    ({ id: String(n), code: `A-${String(n).padStart(2, '0')}`, buyer, status, lines, ...rest });
  return [
    order(2, 'Arif', 'siap', [line('ayam-geprek', 1)], { paidAt: sec(-1500) }),
    order(3, 'Mega', 'siap', [line('geprek-telur', 1), line('es-teh', 1)], { paidAt: sec(-1200) }),
    order(4, 'Yoga', 'siap', [line('ayam-geprek', 1)], { paidAt: sec(-900) }),
    order(5, 'Tari', 'diproses', [line('ayam-geprek', 2)], { paidAt: sec(-420), startedAt: sec(-360) }),
    order(6, 'Bima', 'diproses', [line('geprek-telur', 1), line('es-teh', 1)], { paidAt: sec(-240), startedAt: sec(-180) }),
    order(7, 'Raka', 'menunggu', [line('ayam-geprek', 2), line('es-teh', 1)], { deadline: sec(112), note: 'Sambal dipisah' }),
    order(8, 'Dinda', 'menunggu', [line('geprek-telur', 1)], { deadline: sec(167) }),
    order(9, 'Fajar', 'menunggu', [line('ayam-geprek', 3)], { deadline: sec(210) }),
    order(10, 'Salsa', 'menunggu', [line('ayam-geprek', 1), line('tahu-krispi', 1)], { deadline: sec(281) }),
    order(11, 'Lani', 'menunggu_bayar', [line('geprek-telur', 1)], { deadline: sec(70) }),
  ];
}

// Hitung mundur baru berjalan saat pesanan pertama kali dilihat.
let state: { orders: Order[]; now: number } | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function set(orders: Order[], now: number) {
  state = { orders, now };
  listeners.forEach((l) => l());
}

function enter(o: Order, status: Status, now: number): Order {
  const next = { ...o, status };
  if (status === 'menunggu_bayar') return { ...next, deadline: now + PAY_LIMIT, paysAt: now + DUMMY_PAY_DELAY };
  if (status === 'diterima') return { ...next, deadline: undefined, paidAt: o.paysAt };
  if (status === 'diproses') return { ...next, startedAt: now };
  return next;
}

/** Terapkan pembayaran dan batas waktu yang sudah lewat. Pembayaran tepat waktu didahulukan. */
function advance(o: Order, now: number): Order {
  if (o.status === 'menunggu_bayar' && o.paysAt !== undefined && o.paysAt <= now) return enter(o, 'diterima', now);
  if ((o.status === 'menunggu' || o.status === 'menunggu_bayar') && o.deadline! <= now) return enter(o, 'kedaluwarsa', now);
  return o;
}

function tick() {
  const now = Date.now();
  set((state?.orders ?? seed(now)).map((o) => advance(o, now)), now);
}

const snapshot = () => (state ??= { orders: seed(Date.now()), now: Date.now() });

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(tick, 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearInterval(timer);
    timer = undefined;
  };
}

/** Daftar pesanan, diperbarui tiap detik untuk hitung mundur. */
export const useOrders = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export function ordersNow() {
  tick();
  return state!.orders;
}

export function resetOrders() {
  const now = Date.now();
  set(seed(now), now);
}

/** Pindahkan status. Perpindahan yang tidak ada di NEXT, misalnya sudah kedaluwarsa, diabaikan. */
export function moveOrder(id: string, to: Status, reason?: string) {
  const now = Date.now();
  const orders = ordersNow();
  const order = orders.find((o) => o.id === id);
  if (!order || !NEXT[order.status].includes(to)) return;
  set(orders.map((o) => (o === order ? { ...enter(o, to, now), reason } : o)), now);
  // Pesanan selesai menjadi satu penjualan (PRD M-05).
  if (to === 'selesai') sell(order.lines);
}

export const orderTotal = (o: Order) => o.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
export const itemsText = (o: Order) => o.lines.map((l) => `${l.qty} ${l.name}`).join(', ');
export const secondsLeft = (o: Order, now: number) => Math.max(0, Math.ceil((o.deadline! - now) / 1000));
