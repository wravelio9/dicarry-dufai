# Design: JajanRadar

## 1. Arah visual

Suasananya jajanan malam di pinggir jalan: terpal biru, lampu kuning, sambal merah, dan daun pisang. Warna cerah dipakai untuk memberi arti, bukan untuk menghias semua bagian.

- **Pembeli:** peta malam yang redup dengan toko buka menyala seperti lampu gerobak.
- **Mitra:** terang, sederhana, dan mudah dibaca di bawah matahari.

Jangan meniru logo, warna khas, ikon, atau susunan layar aplikasi lain.

## 2. Warna

| Token | Hex | Penggunaan |
|---|---|---|
| `terpal` | `#1B4B91` | Tindakan utama, tautan |
| `lampu` | `#FFC13B` | Toko buka, sorotan |
| `sambal` | `#B92D1C` | Error, tolak, stok kritis |
| `daun` | `#22693D` | Berhasil, laba positif |
| `arang` | `#1D1F24` | Teks utama |
| `abu` | `#5A6070` | Teks pendukung |
| `kabut` | `#F3F5F9` | Latar Mitra |
| `putih` | `#FFFFFF` | Kartu, bottom sheet |
| `malam` | `#141C2E` | Dasar peta Pembeli |

Teks di atas `lampu` selalu `arang`. Status tidak boleh dibedakan hanya dengan warna; sertakan ikon atau kata.

## 3. Tipografi

- **Judul:** Bricolage Grotesque, 700
- **Isi dan angka:** Plus Jakarta Sans, 400/600/700, angka tabular untuk uang

| Gaya | Mitra | Pembeli |
|---|---|---|
| Angka utama | 36/40 | 28/32 |
| Judul layar | 24/30 | 22/28 |
| Isi | 18/26 | 16/24 |
| Teks pendukung | 16/22 | 14/20 |

Font disimpan di aplikasi supaya tampil saat offline. Tata letak tetap berfungsi dengan ukuran font sistem 200%.

## 4. Jarak dan bentuk

- Kelipatan jarak 4px, tepi layar 16px.
- Area sentuh minimal 48px. Tombol utama Mitra 64px.
- Sudut: input 10px, kartu 14px, bottom sheet 22px di bagian atas.
- Bayangan hanya untuk elemen yang mengambang di atas peta.

## 5. Aplikasi Mitra

Navigasi bawah: **Beranda, Kasir, Pesanan, Stok, Laporan**.

### Beranda

```text
+------------------------------+
| Geprek Bu Rini               |
| [  TOKO BUKA        Tutup  ] |
| Lokasi sedang dibagikan      |
|                              |
| Untung hari ini (perkiraan)  |
| Rp184.000                    |
| Omzet Rp465.000              |
|                              |
| Perlu dicek                  |
| Cabai tinggal 200 g        > |
| 2 menu belum punya resep   > |
|                              |
| [Bicara]        [Foto nota]  |
+------------------------------+
| Beranda Kasir Pesanan Stok.. |
+------------------------------+
```

### Kasir

- Menu terlaris berada paling atas.
- Tiga ketukan: pilih menu, tekan **Bayar**, pilih **Tunai** atau **QRIS**.
- Setelah tersimpan, tampilkan "Penjualan dicatat" dengan tombol **Batalkan** selama 5 detik.
- Saat offline: "Tersimpan di HP. Akan dikirim saat ada sinyal."

### Konfirmasi AI

- Tampilkan foto nota atau kalimat asli bersama hasil bacaan.
- Kolom ragu memakai ikon dan label "Periksa".
- Tombolnya **Simpan 4 bahan**, bukan "OK".
- Tidak ada penyimpanan otomatis.

## 6. Aplikasi Pembeli

Navigasi bawah: **Peta, Pesanan, Favorit, Akun**.

### Peta

```text
+------------------------------+
| [Cari jajanan atau area    ] |
| [Buka] [<1 km] [Harga] [Filter]
|                              |
|         o   gerobak          |
|              *  Anda         |
|    o warung       (12)       |
|                       [Lokasi]
| +--------------------------+ |
| | 18 jajanan buka   Daftar | |
| | Batagor Mang Asep  240 m | |
+-+--------------------------+-+
```

Bottom sheet memiliki tiga tinggi: ringkas 120px, setengah layar, dan penuh. Detail toko menampilkan status, jarak, waktu pembaruan lokasi, menu, lalu ulasan. Tombol **Pesan** tetap terlihat setelah ada item dipilih.

## 7. Penanda dan 3D

| Kategori | 3D | Pengganti 2D |
|---|---|---|
| Keliling | Gerobak | Ikon gerobak |
| Booth | Booth beratap | Ikon atap |
| Warung | Bangunan kecil | Ikon warung |
| Minuman | Gelas | Ikon gelas |
| Makanan berkuah | Mangkuk | Ikon mangkuk |

### Aturan tampilan

| Zoom | Tampilan |
|---|---|
| Di bawah 14 | Cluster 2D dengan jumlah |
| 14 sampai 16 | Ikon 2D atau model sederhana |
| Di atas 16 | Model 3D |

### Anggaran teknis

- Model dekat maksimal 1.500 segitiga, model jauh maksimal 300.
- Satu atlas tekstur 1024px dan material bersama.
- Seluruh GLB maksimal 1,5 MB setelah kompresi.
- Instancing per jenis model. Tidak ada bayangan real-time.
- Cahaya toko memakai emissive atau sprite, bukan lampu terpisah per toko.
- Render ulang hanya saat peta bergerak, data berubah, atau animasi berjalan.

### Gerakan

- Gerobak berpindah antar dua lokasi dalam 1-2 detik.
- Jika jaraknya lebih dari 300 m, pindahkan langsung dengan fade.
- Tidak ada penanda yang berputar atau memantul terus-menerus.
- Area sentuh memakai lapisan tak terlihat minimal 48px, bukan bentuk model.

### Pindah ke 2D

Gunakan 2D jika salah satu terjadi:
- WebGL gagal atau konteks hilang
- `prefers-reduced-motion` aktif
- Pengguna memilih **Mode hemat**
- Rata-rata di bawah 24 fps selama 5 detik

Pilihan ini disimpan di perangkat dan fungsi peta tetap sama.

## 8. State

| Kondisi | Teks | Tindakan |
|---|---|---|
| Peta kosong | "Belum ada jajanan buka di area ini." | Perluas jarak |
| Izin lokasi ditolak | "Cari nama area untuk melihat jajanan di sana." | Cari area |
| Pembeli offline | "Tidak ada koneksi. Data terakhir pukul 19.20." | Coba lagi |
| Mitra offline | "3 catatan belum terkirim." | Lihat catatan |
| AI gagal | "Nota belum terbaca." | Foto ulang / Isi manual |
| Kuota AI habis | "Kuota bantuan AI hari ini habis." | Isi manual |
| Pesanan ditolak | "Penjual tidak bisa menerima pesanan ini." | Cari toko lain |
| Loading | Kerangka sesuai bentuk isi | - |

## 9. Bahasa

- Pakai "HPP" bersama penjelasan "modal per porsi" saat pertama muncul.
- Gunakan kata kerja jelas: **Simpan harga**, **Terima pesanan**, **Tutup toko**.
- Jangan menyalahkan pengguna atau memakai istilah teknis.
- Format uang: `Rp15.000`. Format jam: `19.20`.

## 10. Uji desain

- Lebar 360px dan font sistem 200%
- TalkBack untuk seluruh alur utama
- Mitra di luar ruangan pada siang hari dan satu tangan
- Mode offline serta semua izin ditolak
- Pembeli dengan 50 penanda pada HP RAM 4 GB
