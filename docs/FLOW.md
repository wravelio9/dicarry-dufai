# Alur Aplikasi: JajanRadar

## 1. Pendaftaran Mitra

```mermaid
flowchart TD
  A[Masukkan nomor HP] --> B[Masukkan OTP]
  B --> C{OTP benar?}
  C -- Tidak --> B
  C -- Ya --> D[Pilih jenis usaha]
  D --> E[Isi nama, kategori, lokasi]
  E --> F[Tambah menu pertama]
  F --> G[Beranda]
  G --> H[Lengkapi dokumen]
  H --> I[Diperiksa admin]
```

Mitra bisa memakai kasir sebelum diperiksa admin. Toko baru muncul di peta setelah profil disetujui.

## 2. Buka toko dan lokasi

```mermaid
flowchart TD
  A[Tekan Buka] --> B{Penjual keliling?}
  B -- Tidak --> C[Tampil di titik usaha]
  B -- Ya --> D[Jelaskan izin lokasi]
  D --> E{Izin diberikan?}
  E -- Tidak --> F[Kasir tetap bisa dipakai, toko tidak tampil di peta]
  E -- Ya --> G[Kirim lokasi secara berkala]
  G --> H[Tekan Tutup]
  H --> I[Hentikan layanan dan hapus lokasi]
```

## 3. Kasir dan sinkronisasi

```mermaid
flowchart TD
  A[Pilih menu] --> B[Tekan Bayar]
  B --> C[Pilih Tunai atau QRIS]
  C --> D[Simpan di SQLite dengan UUID]
  D --> E{Online?}
  E -- Tidak --> F[Masuk antrean]
  F --> E
  E -- Ya --> G[Server menghitung ulang]
  G --> H{Valid?}
  H -- Ya --> I[Stok dan laporan diperbarui]
  H -- Tidak --> J[Tampilkan catatan yang perlu diperiksa]
```

Jika harga berubah di antara transaksi dan sinkronisasi, harga saat transaksi tetap dipakai. Server menghitung ulang total dan menandai harga yang tidak cocok dengan riwayat untuk diperiksa.

## 4. Input dengan AI

```mermaid
flowchart TD
  A[Foto, suara, atau teks] --> B{Kuota tersedia?}
  B -- Tidak --> M[Isi manual]
  B -- Ya --> C[AI mengekstrak data]
  C --> D{Hasil valid?}
  D -- Tidak --> M
  D -- Ya --> E[Pengguna memeriksa]
  M --> E
  E --> F[Tekan Simpan]
  F --> G[Backend menghitung]
```

## 5. Pembeli mencari dan memesan

```mermaid
flowchart TD
  A[Buka aplikasi] --> B{Izin lokasi?}
  B -- Ya --> C[Peta di sekitar pembeli]
  B -- Tidak --> D[Cari area]
  D --> C
  C --> E[Filter atau pilih toko]
  E --> F[Lihat menu]
  F --> G[Pilih item]
  G --> H{Sudah masuk?}
  H -- Tidak --> I[Masuk dengan OTP]
  I --> J[Periksa pesanan]
  H -- Ya --> J
  J --> K[Server cek harga dan stok menu]
  K --> L[Pesanan dikirim]
  L --> N[Lacak, ambil, dan bayar]
  N --> O[Beri ulasan]
```

Pembeli bisa melihat peta tanpa akun.

## 6. Status pesanan

```mermaid
stateDiagram-v2
  [*] --> menunggu
  menunggu --> diterima: penjual menerima
  menunggu --> ditolak: penjual menolak
  menunggu --> dibatalkan: pembeli membatalkan
  menunggu --> kedaluwarsa: lewat 5 menit
  diterima --> diproses: penjual mulai
  diterima --> dibatalkan: penjual membatalkan
  diproses --> siap: pesanan siap
  diproses --> dibatalkan: penjual membatalkan
  siap --> selesai: diambil dan dibayar
  siap --> tidak_diambil: penjual menandai
  ditolak --> [*]
  dibatalkan --> [*]
  kedaluwarsa --> [*]
  selesai --> [*]
  tidak_diambil --> [*]
```

- Penolakan dan pembatalan oleh penjual wajib memiliki alasan.
- `selesai` membuat satu transaksi penjualan dan mengurangi stok.
- `tidak_diambil` tidak membuat penjualan. Penjual diminta mencatat makanan yang terbuang.

## 7. Verifikasi admin

```mermaid
flowchart TD
  A[Dokumen masuk] --> B[Admin memeriksa]
  B --> C{Sesuai?}
  C -- Ya --> D[Setujui dan catat audit]
  C -- Tidak --> E[Tolak dengan alasan]
  E --> F[Mitra memperbaiki]
  F --> A
  D --> G[Label tampil di aplikasi pembeli]
```
