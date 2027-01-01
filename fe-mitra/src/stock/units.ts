import type { ComponentProps } from 'react';

import type { Icon } from '@/components/icon';
import type { Tone } from '@/components/pill';

export type BaseUnit = 'g' | 'ml' | 'pcs';

type InputUnit = {
  label: string;
  /** Satuan dasar per satuan ini. */
  factor: number;
  /** Perubahan tombol - dan +, dalam satuan dasar. */
  step: number;
};

type UnitInfo = {
  short: string;
  long: string;
  title: string;
  examples: string;
  icon: ComponentProps<typeof Icon>['name'];
  tone: Tone;
  inputs: [InputUnit, InputUnit];
  quick: { label: string; qty: number }[];
  /** Perubahan tombol - dan + di resep, sekaligus isian awalnya. */
  recipeStep: number;
  /** Isian awal saat menambah stok. */
  initial: { input: 0 | 1; qty: number };
};

export const UNITS: Record<BaseUnit, UnitInfo> = {
  g: {
    short: 'g', long: 'gram', title: 'Gram atau kg', examples: 'Cabai, ayam, beras, tepung', icon: 'cooking-pot', tone: 'clay',
    inputs: [{ label: 'gram', factor: 1, step: 50 }, { label: 'kg', factor: 1000, step: 500 }],
    quick: [{ label: '+50 g', qty: 50 }, { label: '+100 g', qty: 100 }, { label: '+250 g', qty: 250 }, { label: '+1 kg', qty: 1000 }],
    recipeStep: 5,
    initial: { input: 0, qty: 500 },
  },
  ml: {
    short: 'ml', long: 'ml', title: 'Ml atau liter', examples: 'Minyak, kecap, santan, sirup', icon: 'milk', tone: 'green',
    inputs: [{ label: 'ml', factor: 1, step: 50 }, { label: 'liter', factor: 1000, step: 500 }],
    quick: [{ label: '+100 ml', qty: 100 }, { label: '+250 ml', qty: 250 }, { label: '+½ L', qty: 500 }, { label: '+1 L', qty: 1000 }],
    recipeStep: 10,
    initial: { input: 1, qty: 1000 },
  },
  pcs: {
    short: 'buah', long: 'buah', title: 'Buah atau butir', examples: 'Telur, tahu, jeruk, lontong', icon: 'egg', tone: 'cream',
    inputs: [{ label: 'buah', factor: 1, step: 1 }, { label: 'papan (30)', factor: 30, step: 30 }],
    quick: [{ label: '+1', qty: 1 }, { label: '+6', qty: 6 }, { label: '+10', qty: 10 }, { label: '+30', qty: 30 }],
    recipeStep: 1,
    initial: { input: 0, qty: 10 },
  },
};

export const number = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
export const quantity = (n: number, unit: BaseUnit) => `${number(n)} ${UNITS[unit].short}`;
