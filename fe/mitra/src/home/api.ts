import { FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { BaseUnit } from '@/stock/units';
import { strings } from '@/strings';
import { dummyHome, setDummyOpen } from './dummy';

export type Order = {
  id: string;
  code: string;
  buyer_name: string;
  items: string;
  total: number;
  /** Sisa detik saat server menjawab. */
  expires_in: number;
};

export type Home = {
  merchant: { id: string; name: string; owner_name: string; is_open: boolean; on_map: boolean };
  /** Tujuh hari, yang terakhir hari ini. */
  days: { day: string; revenue: number; profit: number; cogs_complete: boolean }[];
  orders: Order[];
  low_stock: { id: string; name: string; qty: number; unit: BaseUnit }[];
  menus_without_recipe: number;
};

/** Error dengan pesan yang boleh ditampilkan ke pengguna. */
export class UserError extends Error {}

async function requireSession(supabase: SupabaseClient) {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  // shortcut: login otomatis khusus development, hapus saat layar OTP (M-01) tersedia
  const email = process.env.EXPO_PUBLIC_DEV_EMAIL;
  const password = process.env.EXPO_PUBLIC_DEV_PASSWORD;
  if (!__DEV__ || !email || !password) throw new UserError(strings.signedOut);
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function fetchHome(): Promise<Home> {
  if (!supabase) return dummyHome();
  await requireSession(supabase);
  const { data, error } = await supabase.rpc('my_merchant_home');
  if (error) throw error;
  if (!data) throw new UserError(strings.noMerchant);
  return data as Home;
}

export async function setStoreOpen(merchantId: string, isOpen: boolean) {
  if (!supabase) return setDummyOpen(isOpen);
  const { error } = await supabase.functions.invoke('merchant-status', {
    body: { merchant_id: merchantId, is_open: isOpen },
  });
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => null);
    throw new UserError(body?.error?.message ?? strings.offline);
  }
  if (error) throw error;
}
