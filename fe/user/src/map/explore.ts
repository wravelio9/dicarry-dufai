import { router } from 'expo-router';

import { createStore } from '@/lib/store';
import { noFilters, type Filters } from '@/shops/filter';

/** Objek baru setiap kali toko dipilih, supaya peta kembali ke toko yang sama setelah digeser. */
type Explore = { filters: Filters; selected: { id: string } | null; listOpen: boolean };

const initial: Explore = { filters: noFilters, selected: null, listOpen: false };
const store = createStore(initial);

export const useExplore = () => store.useStore((s) => s);

export const explore = {
  /** Membuka peta dari halaman lain: filter lama dibuang. */
  start: (patch: { filters?: Partial<Filters>; listOpen?: boolean } = {}) =>
    store.set({ ...initial, ...patch, filters: { ...noFilters, ...patch.filters } }),
  filter: (patch: Partial<Filters>) => store.set({ ...store.get(), filters: { ...store.get().filters, ...patch } }),
  /** Membuka halaman toko. Saat kembali, peta sudah berpusat di toko itu. */
  openShop: (id: string) => {
    store.set({ ...store.get(), selected: { id }, listOpen: false });
    router.push({ pathname: '/toko/[id]', params: { id } });
  },
  setList: (listOpen: boolean) => store.set({ ...store.get(), listOpen }),
};
