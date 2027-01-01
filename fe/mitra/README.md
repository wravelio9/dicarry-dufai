# JajanRadar Mitra

Aplikasi penjual JajanRadar (Expo SDK 58). Semua halaman bisa dicoba dengan data dummy; AI, kamera, rekaman suara, dan Google Sheets masih simulasi.

Dokumen produk ada di [docs](../docs): [PRD](../docs/PRD.md), [alur](../docs/FLOW.md), dan [kontrak API](../docs/API.md).

## Menjalankan

Yang dibutuhkan:

- Node.js 24 (minimal 24.3)
- Aplikasi **Expo Go** di HP, versi yang mendukung SDK 58

```bash
git clone https://github.com/wravelio9/dicarry-dufai.git
cd dicarry-dufai/fe-mitra
npm ci
npm start
```

Lalu pilih salah satu:

- **HP:** sambungkan HP ke Wi-Fi yang sama dengan laptop, lalu scan QR di terminal (Android lewat Expo Go, iPhone lewat Kamera).
- **Browser:** tekan `w` di terminal.

Tidak perlu `.env`, login, atau Docker. Tanpa konfigurasi, aplikasi memakai data dummy yang kembali ke awal setiap kali aplikasi dimuat ulang.

`npm run android` dan `npm run ios` membuat build native, jadi butuh Android Studio atau Xcode. Untuk sehari-hari cukup `npm start`.

## Memakai backend lokal (opsional)

Saat ini hanya Beranda yang membaca backend. Halaman lain selalu memakai data dummy.

1. Nyalakan Docker Desktop, lalu ikuti [be/README.md](../be/README.md).
2. Salin `.env.example` menjadi `.env.local` dan isi kuncinya sesuai petunjuk di file itu.
3. Jalankan `npx expo start --clear`.

Untuk kembali ke data dummy, kosongkan `EXPO_PUBLIC_SUPABASE_URL`, lalu ulangi langkah 3.

## Testing

`npm test` menguji rumus stok, HPP, saran harga, dan laba. `npm run test:e2e` menguji alur semua halaman di browser dengan Playwright. Sekali saja di awal, unduh browsernya:

```bash
npx playwright install chromium
```

| Perintah | Fungsi |
|---|---|
| `npm run test:e2e` | Jalankan semua tes |
| `npm run test:e2e -- --ui` | Pilih tes dan lihat setiap langkahnya |
| `npm run test:e2e -- --headed` | Jalankan dengan browser terlihat |
| `npm run test:e2e -- e2e/kasir.spec.ts` | Jalankan satu file |
| `npx playwright show-report` | Buka laporan terakhir, termasuk screenshot tes yang gagal |

Playwright menyalakan Expo sendiri di port 8082 dan selalu memakai data dummy. Tes ini berjalan di versi web, jadi keyboard dan tampilan HP tetap perlu dicek lewat Expo Go.

## Sebelum push

```bash
npx tsc --noEmit
npm run lint
npm test
npm run test:e2e
```

## Kalau bermasalah

| Gejala | Coba |
|---|---|
| Layar kosong atau perubahan tidak muncul | Tekan `r` di terminal Expo. Kalau tetap sama, jalankan `npx expo start --clear` dan scan ulang QR. |
| HP tidak bisa tersambung | Pastikan Wi-Fi sama dan Windows Firewall mengizinkan Node.js. |
| Expo Go menolak versi SDK | Perbarui Expo Go. |
| Daftar pesanan kosong | Pesanan contoh kedaluwarsa dalam beberapa menit. Tekan **Tutup** lalu **Buka** di Beranda. |
