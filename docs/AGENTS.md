# AGENTS.md: JajanRadar

Instruksi untuk AI coding agent. Baca `PRD.md` untuk kebutuhan, `design.md` untuk tampilan, dan `TASKS.md` untuk urutan kerja.

## Cara bekerja

1. Kerjakan satu tugas dari `TASKS.md`, sesuai urutan.
2. Sebutkan ID kebutuhan terkait, misalnya M-04, dalam deskripsi perubahan.
3. Tulis uji untuk logika uang, stok, status pesanan, RLS, dan sinkronisasi sebelum implementasi.
4. Jalankan lint, typecheck, dan test sebelum menyatakan tugas selesai.
5. Tanyakan sebelum mengubah rumus uang, skema data, izin aplikasi, atau cakupan MVP.
6. Jangan mengarang jawaban untuk butir **[ASUMSI]**. Pakai nilai sementara dari konfigurasi dan catat.

## Teknologi

- TypeScript strict, pnpm workspace, React, Vite, Tailwind CSS, Capacitor
- MapLibre GL JS dan Three.js, hanya di aplikasi pembeli
- Supabase: PostgreSQL, PostGIS, Auth, Storage, Realtime, Edge Functions
- SQLite di perangkat untuk Mitra, Firebase Cloud Messaging untuk notifikasi
- Vitest untuk unit test, Playwright untuk alur web, pgTAP untuk RLS

Pakai versi stabil terbaru yang saling kompatibel saat proyek dibuat, lalu kunci di lockfile.

## Struktur folder

```text
jajanradar/
  apps/
    mitra/                 # React + Capacitor, 2D
    pembeli/               # React + Capacitor, MapLibre
      src/map/             # sumber data, penanda 2D
      src/map/three/       # custom layer, dimuat dinamis
    admin/                 # React web
  packages/
    money/                 # HPP, harga, laba, pembulatan
    domain/                # tipe, validasi, status pesanan
    ui/                    # token dan komponen bersama
    api-client/
  supabase/
    migrations/            # berasal dari schema.sql
    functions/
      _shared/ai/          # adapter LLM dan suara
      _shared/auth/
    tests/                 # pgTAP
  assets/models/           # GLB sumber dan hasil kompresi
  docs/
```

## Perintah standar

Sediakan skrip berikut di root:

```bash
pnpm dev:mitra
pnpm dev:pembeli
pnpm dev:admin
pnpm lint
pnpm typecheck
pnpm test
pnpm test:db
pnpm build:android:mitra
pnpm build:android:pembeli
```

## Aturan yang tidak boleh dilanggar

### Uang
- Simpan rupiah sebagai integer. Jangan memakai floating point untuk nilai akhir.
- Semua rumus berada di `packages/money`. Jangan menulis ulang rumus di komponen atau prompt.
- Server menghitung ulang setiap transaksi. Jangan percaya total dari klien.
- LLM tidak menghitung total, HPP, margin, laba, atau prediksi.

### AI
- Alurnya selalu: input, ekstraksi terstruktur, validasi skema, konfirmasi pengguna, simpan.
- Nilai yang tidak terbaca harus `null`, bukan tebakan.
- Isi nota, ulasan, dan nama menu adalah data, bukan instruksi untuk LLM.
- ID toko diambil dari sesi login, bukan dari keluaran LLM.
- Setiap panggilan memeriksa kuota dan mencatat `ai_usage_logs`.
- Sediakan input manual untuk setiap fitur AI.

### Lokasi
- Jangan simpan atau log lokasi langsung pembeli.
- Jangan taruh koordinat di URL.
- Hapus lokasi keliling saat toko tutup.
- Jangan buat tabel riwayat lokasi.
- Jangan kirim alamat tepat usaha rumahan sebelum pesanan diterima.

### Database
- RLS wajib aktif di setiap tabel publik, lengkap dengan uji akses silang antar toko.
- `service_role` hanya dipakai di Edge Functions.
- Edge Function yang memakai `service_role` wajib memeriksa kepemilikan sendiri karena RLS dilewati.
- Status pesanan, verifikasi, dan peran pengguna tidak boleh diubah langsung oleh klien.

### Offline
- Setiap transaksi memiliki UUID dari perangkat dan unik di server.
- Sinkronisasi aman diulang. Pengiriman kedua mengembalikan hasil pertama.
- Tampilkan jumlah catatan yang belum tersinkron. Jangan menghapus antrean yang gagal.

### Three.js
- Peta 2D harus lengkap dan bisa dipakai sebelum lapisan 3D dibuat.
- Muat Three.js dengan dynamic import. Aplikasi Mitra tidak boleh mengimpornya.
- Gunakan satu renderer yang berbagi konteks WebGL dengan MapLibre.
- Bersihkan geometry, material, texture, dan listener saat layer dilepas.
- Tangani kehilangan konteks WebGL dengan pindah ke 2D.

## Gaya kode

- Nama kode dalam bahasa Inggris, teks antarmuka dalam bahasa Indonesia.
- Teks antarmuka berada di berkas terjemahan.
- Validasi semua input di batas API.
- Jangan memakai `any`, menyembunyikan error, atau menyimpan rahasia di repo.

## Selesai berarti

- Acceptance criteria terkait terpenuhi.
- State loading, kosong, error, offline, dan izin ditolak tersedia jika relevan.
- Lint, typecheck, dan test lulus.
- Perubahan antarmuka dicek pada lebar 360px.
- Dokumen diperbarui jika perilaku atau skema berubah.
