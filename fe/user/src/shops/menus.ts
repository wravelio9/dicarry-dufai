import type { Food } from './data';

export type MenuArt = Food | 'Bakso' | 'KueCubit' | 'Martabak' | 'Batagor' | 'Kopi' | 'Boba' | 'EsBuah';
export type MenuItem = { id: string; name: string; note: string; price: number; art: MenuArt };

const item = (id: string, name: string, note: string, price: number, art: MenuArt): MenuItem => ({ id, name, note, price, art });
const teh = item('teh', 'Es teh', 'Manis atau tawar', 4000, 'Minuman');
const nasi = item('nasi', 'Nasi putih', 'Satu porsi', 4000, 'Nasi');

// Data dummy. Harga termurah tiap toko harus sama dengan priceFrom di data.ts.
export const menus: Record<string, MenuItem[]> = {
  geprek: [
    item('ayam', 'Ayam geprek', 'Ayam tepung, sambal bawang, nasi', 15000, 'Ayam'),
    item('telur', 'Geprek telur', 'Telur dadar krispi, sambal, nasi', 12000, 'Telur'),
    teh,
    nasi,
    item('tahu', 'Tahu krispi', 'Isi lima, sambal kecap', 8000, 'Gorengan'),
  ],
  esteh: [
    item('manis', 'Es teh manis', 'Gula asli, bisa kurang manis', 5000, 'Minuman'),
    item('lemon', 'Es teh lemon', 'Perasan lemon segar', 8000, 'Minuman'),
    item('susu', 'Es teh susu', 'Teh hitam, susu kental', 9000, 'Boba'),
  ],
  bakso: [
    item('urat', 'Bakso urat', 'Empat bakso, mi, kuah sapi', 18000, 'Bakso'),
    item('halus', 'Bakso halus', 'Lima bakso, bihun, kuah sapi', 15000, 'Bakso'),
    item('telur', 'Telur rebus', 'Satu butir', 6000, 'Telur'),
    item('teh', 'Teh hangat', 'Manis atau tawar', 6000, 'Minuman'),
  ],
  kuecubit: [
    item('original', 'Kue cubit original', 'Isi sepuluh, meses', 12000, 'KueCubit'),
    item('matcha', 'Kue cubit matcha', 'Isi sepuluh, setengah matang', 15000, 'KueCubit'),
    item('red', 'Kue cubit red velvet', 'Isi sepuluh, keju', 16000, 'KueCubit'),
  ],
  martabak: [
    item('mini', 'Martabak mini', 'Cokelat kacang, isi empat', 12000, 'Martabak'),
    item('keju', 'Martabak keju', 'Keju parut, susu kental', 28000, 'Martabak'),
    item('telur', 'Martabak telur', 'Dua telur, daging cincang', 30000, 'Telur'),
  ],
  buah: [
    item('campur', 'Es buah campur', 'Semangka, melon, pepaya, sirup', 12000, 'EsBuah'),
    item('semangka', 'Jus semangka', 'Tanpa gula tambahan', 8000, 'EsBuah'),
  ],
  batagor: [
    item('kuah', 'Batagor kuah', 'Isi lima, kuah kaldu', 12000, 'Bakso'),
    item('kacang', 'Batagor bumbu kacang', 'Isi lima, kecap, jeruk limau', 10000, 'Batagor'),
    item('siomay', 'Siomay campur', 'Siomay, tahu, kol, telur', 13000, 'Batagor'),
  ],
  kopi: [
    item('susu', 'Kopi susu gula aren', 'Dingin atau panas', 12000, 'Kopi'),
    item('hitam', 'Kopi hitam', 'Robusta, tanpa gula', 7000, 'Kopi'),
  ],
  uduk: [
    item('komplit', 'Nasi uduk komplit', 'Ayam goreng, telur, orek, sambal', 18000, 'Ayam'),
    item('biasa', 'Nasi uduk biasa', 'Orek tempe, bihun, sambal', 9000, 'Nasi'),
    item('telur', 'Telur balado', 'Satu butir', 9000, 'Telur'),
  ],
  tahu: [
    item('kecil', 'Tahu krispi kecil', 'Isi lima, cabai rawit', 5000, 'Gorengan'),
    item('besar', 'Tahu krispi besar', 'Isi dua belas, bumbu tabur', 11000, 'Gorengan'),
  ],
  boba: [
    item('aren', 'Boba gula aren', 'Susu segar, boba hangat', 15000, 'Boba'),
    item('taro', 'Es taro', 'Susu, taro, boba', 14000, 'Boba'),
    item('teh', 'Es teh susu', 'Tanpa boba', 10000, 'Minuman'),
  ],
  dapur: [
    item('rames', 'Nasi rames', 'Tiga sayur, tempe, sambal', 11000, 'Nasi'),
    item('ayam', 'Nasi ayam goreng', 'Ayam kampung, lalapan, sambal', 20000, 'Ayam'),
  ],
  pecel: [
    item('ayam', 'Pecel ayam', 'Ayam goreng, lalapan, sambal', 20000, 'Ayam'),
    item('tahu', 'Tahu tempe', 'Dua tahu, dua tempe, sambal', 15000, 'Gorengan'),
  ],
  bakwan: [
    item('bakwan', 'Bakwan sayur', 'Satu buah', 2000, 'Batagor'),
    item('tahu', 'Tahu isi', 'Satu buah', 2500, 'Gorengan'),
  ],
};
