// Data dummy, diganti `POST /daily-report` saat BE tersambung. Angkanya milik 29 Desember 2026, sesuai mockup.
export type Totals = { revenue: number; cogs: number; waste: number; other: number };

/** Laba (PRD bagian 5). */
export const profitOf = (t: Totals) => t.revenue - t.cogs - t.waste - t.other;

/** Tujuh hari, yang terakhir hari ini. */
export const DAYS = [
  { day: '2026-12-23', revenue: 361000, profit: 143000 },
  { day: '2026-12-24', revenue: 382000, profit: 151000 },
  { day: '2026-12-25', revenue: 434000, profit: 172000 },
  { day: '2026-12-26', revenue: 489000, profit: 196000 },
  { day: '2026-12-27', revenue: 398000, profit: 158000 },
  { day: '2026-12-28', revenue: 412000, profit: 164000 },
  { day: '2026-12-29', revenue: 465000, profit: 184000 },
];

export const TODAY: Totals = { revenue: 465000, cogs: 233400, waste: 12600, other: 35000 };
export const MONTH: Totals = { revenue: 12480000, cogs: 6270000, waste: 310000, other: 940000 };
export const YEAR: Totals = { revenue: 114900000, cogs: 57830000, waste: 2950000, other: 8650000 };

/** Laba per minggu bulan ini, jumlahnya sama dengan laba bulan. */
export const WEEK_PROFITS = [1115000, 1208000, 1287000, 1350000];
/** Laba Januari sampai Desember, jumlahnya sama dengan laba tahun. */
export const MONTH_PROFITS = [
  2885000, 3000000, 3400000, 3115000, 3575000, 3805000, 3690000, 3980000, 4210000, 4340000, 4510000, 4960000,
];

export const FORECAST = { low: 16, high: 24, menu: 'ayam geprek', basis: '4 Rabu terakhir' };
export const BEST_SELLER = { menuId: 'ayam-geprek', qty: 118 };
export const TOP_WASTE = { name: 'Cabai', cost: 142000 };
