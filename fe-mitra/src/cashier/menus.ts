import type { ComponentProps } from 'react';

import type { Icon } from '@/components/icon';

export type Menu = {
  id: string;
  name: string;
  price: number;
  unit: string;
  icon: ComponentProps<typeof Icon>['name'];
};

// Data dummy, diganti tabel `menus` saat BE tersambung.
export const MENUS: Menu[] = [
  { id: 'ayam-geprek', name: 'Ayam geprek', price: 15000, unit: 'porsi', icon: 'drumstick' },
  { id: 'geprek-telur', name: 'Geprek telur', price: 12000, unit: 'porsi', icon: 'egg-fried' },
  { id: 'es-teh', name: 'Es teh', price: 4000, unit: 'gelas', icon: 'cup-soda' },
  { id: 'nasi-putih', name: 'Nasi putih', price: 4000, unit: 'porsi', icon: 'soup' },
  { id: 'tahu-krispi', name: 'Tahu krispi', price: 8000, unit: 'porsi', icon: 'cookie' },
];

export type Line = Menu & { qty: number };
