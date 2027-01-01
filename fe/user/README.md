# JajanRadar Pembeli

Aplikasi pembeli JajanRadar (Expo SDK 58). Halaman Beranda, Peta, dan detail toko sudah bisa dicoba dengan data dummy. Pesanan, Favorit, dan Akun belum dibuat.

## Menjalankan

Yang dibutuhkan: Node.js 24 dan **Expo Go** di HP, versi yang mendukung SDK 58.

```bash
cd fe-user
npm ci
npm start
```

Scan QR di terminal dengan HP di Wi-Fi yang sama, atau tekan `w` untuk membuka di browser.

## Peta dan ilustrasi

Petanya ilustrasi, bukan peta asli. Letak toko diatur oleh `lot` di [src/shops/data.ts](src/shops/data.ts), dan gambarnya dibuat oleh skrip di folder [art](art).

Setelah mengubah letak toko atau bentuk gambar, jalankan `npm run art`. Toko baru juga perlu gambar di `art/shapes.mjs`, satu baris di `src/shops/images.ts`, dan menu di `src/shops/menus.ts`.

## Sebelum push

```bash
npx tsc --noEmit
npm run lint
npm test
npm run test:e2e
```

Sebelum `test:e2e` atau `art` pertama kali, jalankan `npx playwright install chromium`. Playwright memakai port 8083.
