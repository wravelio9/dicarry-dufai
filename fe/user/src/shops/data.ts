export type ShopKind = 'Keliling' | 'Booth' | 'Warung';
export type Food = 'Ayam' | 'Telur' | 'Minuman' | 'Nasi' | 'Gorengan';

export type Shop = {
  id: string;
  name: string;
  kind: ShopKind;
  foods: Food[];
  area: string;
  priceFrom: number;
  rating: number;
  reviews: number;
  distance: number;
  open: boolean;
  favorite?: boolean;
  halal?: boolean;
  /** Umur lokasi terakhir. Hanya penjual keliling yang membagikan lokasi. */
  updatedSeconds?: number;
  /** Petak di peta ilustrasi. Pembeli berdiri di [0, 0]. */
  lot: readonly [number, number];
};

// Data dummy, urut dari yang paling dekat. Petaknya juga dipakai art/render.mjs untuk menggambar peta.
export const shops: Shop[] = [
  { id: 'geprek', name: 'Geprek Bu Rini', kind: 'Keliling', foods: ['Ayam', 'Nasi'], area: 'Kemanggisan', priceFrom: 4000, rating: 4.7, reviews: 128, distance: 55, open: true, favorite: true, halal: true, updatedSeconds: 20, lot: [78, -78] },
  { id: 'esteh', name: 'Es Teh Senja', kind: 'Booth', foods: ['Minuman'], area: 'Kemanggisan', priceFrom: 5000, rating: 4.5, reviews: 76, distance: 57, open: true, lot: [-78, 78] },
  { id: 'bakso', name: 'Bakso Pak Darmi', kind: 'Warung', foods: [], area: 'Kemanggisan', priceFrom: 6000, rating: 4.8, reviews: 211, distance: 87, open: true, favorite: true, halal: true, lot: [-172, -78] },
  { id: 'kuecubit', name: 'Kue Cubit Kiki', kind: 'Booth', foods: [], area: 'Palmerah', priceFrom: 12000, rating: 4.6, reviews: 65, distance: 96, open: true, lot: [78, 172] },
  { id: 'martabak', name: 'Martabak Mila', kind: 'Booth', foods: ['Telur', 'Gorengan'], area: 'Kemanggisan', priceFrom: 12000, rating: 4.7, reviews: 162, distance: 115, open: true, halal: true, lot: [-78, -172] },
  { id: 'buah', name: 'Es Buah Wati', kind: 'Booth', foods: ['Minuman'], area: 'Palmerah', priceFrom: 8000, rating: 4.4, reviews: 58, distance: 140, open: true, lot: [78, 328] },
  { id: 'batagor', name: 'Batagor Mang Asep', kind: 'Keliling', foods: ['Gorengan'], area: 'Palmerah', priceFrom: 10000, rating: 4.6, reviews: 94, distance: 150, open: true, updatedSeconds: 45, lot: [172, 172] },
  { id: 'kopi', name: 'Kopi Bang Jali', kind: 'Keliling', foods: ['Minuman'], area: 'Rawa Belong', priceFrom: 7000, rating: 4.5, reviews: 83, distance: 168, open: true, updatedSeconds: 130, lot: [172, -172] },
  { id: 'uduk', name: 'Nasi Uduk Bu Yanti', kind: 'Warung', foods: ['Nasi', 'Ayam', 'Telur'], area: 'Rawa Belong', priceFrom: 9000, rating: 4.8, reviews: 187, distance: 185, open: true, halal: true, lot: [328, -78] },
  { id: 'tahu', name: 'Tahu Krispi Tole', kind: 'Keliling', foods: ['Gorengan'], area: 'Rawa Belong', priceFrom: 5000, rating: 4.3, reviews: 41, distance: 210, open: true, halal: true, updatedSeconds: 80, lot: [-422, -78] },
  { id: 'boba', name: 'Es Boba Sari', kind: 'Booth', foods: ['Minuman'], area: 'Rawa Belong', priceFrom: 10000, rating: 4.5, reviews: 109, distance: 230, open: true, lot: [-172, -422] },
  { id: 'dapur', name: 'Dapur Mbah Ninik', kind: 'Warung', foods: ['Nasi', 'Ayam'], area: 'Kemanggisan', priceFrom: 11000, rating: 4.9, reviews: 240, distance: 256, open: true, halal: true, lot: [-328, -328] },
  { id: 'pecel', name: 'Pecel Ayam Cak Umar', kind: 'Warung', foods: ['Ayam', 'Nasi'], area: 'Palmerah', priceFrom: 15000, rating: 4.6, reviews: 133, distance: 290, open: false, lot: [328, 172] },
  { id: 'bakwan', name: 'Bakwan Bu Tini', kind: 'Keliling', foods: ['Gorengan'], area: 'Slipi', priceFrom: 2000, rating: 4.2, reviews: 37, distance: 1200, open: false, updatedSeconds: 5400, lot: [422, 422] },
];
