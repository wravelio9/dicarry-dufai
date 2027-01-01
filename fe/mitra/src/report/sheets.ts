import { createStore } from '@/lib/store';

/** Sambungan Google Sheets, hanya simulasi sampai BE tersedia. */
const sheets = createStore({ connected: true, autoSend: true, tidy: true, file: 'Catatan Geprek Bu Rini 2026', sentAt: '19.18' });
export const useSheets = () => sheets.useStore((s) => s);
export const sheetsNow = sheets.get;
export const setSheets = (change: Partial<ReturnType<typeof sheets.get>>) => sheets.set({ ...sheets.get(), ...change });
