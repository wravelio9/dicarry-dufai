# Backend JajanRadar

Supabase: PostgreSQL + PostGIS, Auth, dan Edge Functions. Kontrak API ada di [docs/API.md](../docs/API.md).

## Menjalankan

Butuh Node.js dan Docker Desktop yang sedang berjalan.

```bash
cd be
npm install
npm start        # pertama kali mengunduh image, lalu menjalankan migrasi dan data contoh
npm run status   # alamat API dan PUBLISHABLE_KEY
```

Realtime, Storage, Studio, email lokal, dan analytics dimatikan di `supabase/config.jsonc` karena belum dipakai. Ubah `enabled` menjadi `true` saat fiturnya dibuat.

## Menghubungkan aplikasi mitra

1. Salin `fe-mitra/.env.example` menjadi `fe-mitra/.env.local`, lalu isi `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Untuk HP lewat Wi-Fi, ganti `127.0.0.1` dengan IP laptop (`ipconfig`). Untuk emulator Android, pakai `10.0.2.2`.
3. Jalankan `npx expo start --clear` di `fe-mitra`.

Aplikasi masuk otomatis sebagai `rini@contoh.test` (kata sandi `geprek123`) selama development.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run reset` | **Menghapus semua data lokal**, lalu mengulang migrasi dan data contoh |
| `npm run demo:orders` | Menyegarkan 4 pesanan contoh, karena pesanan kedaluwarsa setelah 5 menit |
| `npm run test:db` | Uji `my_merchant_home` (laba, zona waktu, hak akses) |
| `npm run test:functions` | Uji `merchant-status` ke Supabase lokal |

## Isi

- `supabase/migrations/`: migrasi pertama adalah salinan `docs/schema.sql`. Perubahan berikutnya selalu migrasi baru.
- `supabase/functions/merchant-status/`: buka dan tutup toko (M-02).
- `supabase/seed.sql`, `supabase/demo-orders.sql`: data contoh, hanya untuk lokal.
