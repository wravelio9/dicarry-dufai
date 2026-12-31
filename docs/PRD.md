## PRD: JajanRadar

Status: draf 1, 28 Desember 2026. "JajanRadar" adalah nama sementara.
Dokumen terkait: `AGENTS.md`, `design.md`, `SKILLS.md`, `FLOW.md`, `schema.sql`, `API.md`, `TASKS.md`.

Tanda **[ASUMSI]** berarti belum divalidasi dan harus dicek sebelum fitur terkait dibangun.

## 1. Ringkasan

JajanRadar terdiri dari dua aplikasi Android dengan satu backend dan satu panel admin web.

- **JajanRadar Mitra** membantu UMKM FnB mencatat penjualan, menghitung HPP, dan mengurangi bahan terbuang.
- **JajanRadar** membantu pembeli menemukan jajanan UMKM terdekat yang sedang buka lewat peta.

### Masalah yang diselesaikan


| Masalah UMKM                    | Jawaban produk                                  |
| ------------------------------- | ----------------------------------------------- |
| HPP dihitung kira-kira          | Kalkulator HPP dari teks, suara, atau foto nota |
| Transaksi tidak tercatat        | Kasir offline dan catat dengan suara            |
| Bahan terbuang                  | Stok, resep, dan prediksi produksi              |
| Harga bahan naik tanpa disadari | Peringatan margin                               |
| Sulit ditemukan pembeli         | Peta dengan status buka dan lokasi keliling     |
| Tidak sempat membuat promosi    | Pembuat deskripsi, caption, dan ide promo       |

## 2. Pengguna

1. **Mitra:** pemilik warung, booth, gerobak keliling, atau usaha rumahan. Sering memakai HP spek rendah dan mencatat sambil melayani pembeli.
2. **Pembeli:** usia 17-35 tahun, mencari makanan terjangkau di sekitarnya.
3. **Admin:** memverifikasi UMKM, memoderasi ulasan, dan menangani laporan.

## 3. Keputusan atas konflik dalam brief


| Konflik                                                                   | Keputusan                                                                                                                                                                        |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uang dihitung di backend, tetapi kasir harus jalan offline                | Rumus berada di paket bersama`packages/money`. HP menghitung sementara, server menghitung ulang saat sinkron, dan angka server yang berlaku. LLM tidak pernah menghitung uang.   |
| Notifikasi penjual mendekat, tetapi lokasi pembeli tidak disimpan         | Pembeli dapat memilih sendiri satu titik pantau, misalnya kantor. Titik ini opsional, dibulatkan sekitar 100 m, dan bisa dihapus. Posisi langsung pembeli tidak pernah disimpan. |
| Usaha rumahan perlu tampil di peta, tetapi alamatnya adalah rumah pribadi | Peta menampilkan titik perkiraan. Alamat tepat hanya dibuka setelah pesanan diterima.                                                                                            |
| Status halal bisa diklaim sepihak                                         | Label "Bersertifikat halal" hanya muncul setelah admin memeriksa. Selain itu tampil "Belum terverifikasi".                                                                       |

## 4. Kebutuhan fungsional

Prioritas: **P0** wajib untuk rilis, **P1** masuk MVP setelah P0 stabil.

### 4.1 Aplikasi Mitra

**M-01 Daftar dan profil (P0)**
Sebagai pemilik usaha, saya ingin mendaftar dengan nomor HP supaya tidak perlu mengingat kata sandi.

- OTP berlaku 5 menit, maksimal 5 percobaan, dan kirim ulang setelah 60 detik.
- Profil minimum: nama usaha, kategori, jenis usaha, dan lokasi. Foto dan izin bisa menyusul.
- 8 dari 10 mitra uji menyelesaikan pendaftaran dalam 5 menit tanpa bantuan.

**M-02 Buka/Tutup dan lokasi keliling (P0)**
Sebagai penjual keliling, saya ingin membagikan lokasi hanya saat berjualan.

- Status berubah dengan satu ketukan dan terlihat pembeli dalam 5 detik saat online.
- Saat Buka, HP mengirim lokasi setiap 30 detik atau setelah berpindah 30 m, mana yang lebih dulu, dengan jeda minimal 10 detik.
- Notifikasi tetap tampil selama lokasi dibagikan.
- Saat Tutup, titik lokasi keliling dihapus dari server.
- Lokasi yang tidak diperbarui 15 menit tidak ditampilkan sebagai buka.

**M-03 Menu (P0)**
Sebagai pemilik usaha, saya ingin menandai menu habis supaya pembeli tidak kecewa.

- Tambah, ubah, arsipkan, dan atur harga dalam rupiah bulat.
- Menu habis tidak bisa dipesan.
- Foto dikompresi menjadi maksimal 300 KB sebelum diunggah.

**M-04 Kasir offline (P0)**
Sebagai penjual, saya ingin mencatat penjualan tanpa sinyal.

- Satu menu tunai bisa dicatat maksimal dalam 3 ketukan.
- 200 transaksi offline tersinkron tanpa duplikat atau kehilangan.
- Pembayaran dicatat sebagai tunai atau QRIS. Aplikasi menulis jelas bahwa QRIS dicatat manual dan tidak dicek otomatis.
- Transaksi salah dibatalkan dengan alasan, bukan dihapus.

**M-05 Pesanan ambil sendiri (P0)**
Sebagai penjual, saya ingin menerima atau menolak pesanan masuk.

- Pesanan yang tidak dijawab 5 menit otomatis kedaluwarsa. **[ASUMSI]**
- Perubahan status mengikuti diagram di `FLOW.md`; perubahan lain ditolak server.
- Pesanan selesai otomatis menjadi satu transaksi penjualan.

**M-06 Stok dan resep (P0)**
Sebagai pemilik usaha, saya ingin stok berkurang otomatis saat menu terjual.

- Satuan dasar: gram, mililiter, atau buah.
- Penjualan mengurangi stok sesuai resep. Stok boleh minus, tetapi mitra diminta mengecek ulang.
- Bahan terbuang dicatat terpisah dan masuk laporan.

**M-07 Laporan harian (P0)**
Sebagai pemilik usaha, saya ingin tahu untung hari ini.

- Menampilkan omzet, HPP terjual, bahan terbuang, biaya lain, dan laba.
- Hari dihitung dengan zona waktu usaha: WIB, WITA, atau WIT.
- Menu tanpa resep ditandai "HPP belum lengkap" dan laba diberi label perkiraan.

**M-08 Kalkulator HPP (P0)**
Sebagai pemilik usaha, saya ingin memotret nota supaya tidak mengetik semua bahan.

- Pengguna wajib memeriksa hasil bacaan AI sebelum disimpan.
- Bacaan yang diragukan ditandai dan tidak diisi dengan tebakan.
- Jika AI gagal, input manual tetap tersedia.
- Target: minimal 85% kolom nota terbaca benar pada 100 nota uji. **[ASUMSI]**

**M-09 Catat dengan suara (P1)**
Sebagai penjual, saya ingin berkata "laku 5 ayam geprek, beli cabai 30 ribu".

- Satu kalimat bisa menghasilkan beberapa catatan, masing-masing dapat diubah.
- Nama menu yang tidak cocok meminta pilihan, bukan membuat menu baru.
- Rekaman dihapus dari server setelah diproses, paling lama 24 jam.

**M-10 Prediksi produksi (P1)**
Sebagai penjual, saya ingin tahu perkiraan jumlah yang perlu disiapkan besok.

- Hasil berupa rentang dan selalu diberi label "Perkiraan".
- Kurang dari 14 hari jualan memakai rata-rata sederhana.
- Alasan singkat ditampilkan, misalnya "rata-rata 4 Jumat terakhir".

**M-11 Peringatan margin (P1)**
Sebagai pemilik usaha, saya ingin tahu saat kenaikan bahan menggerus untung.

- Muncul jika margin menu turun di bawah target pilihan mitra.
- Maksimal satu notifikasi per menu per hari.

**M-12 Pembuat promosi (P1)**
Sebagai pemilik usaha, saya ingin membuat caption tanpa bingung menulis.

- Menghasilkan 3 pilihan yang bisa diedit dan disalin.
- AI tidak boleh mengarang klaim halal, kesehatan, penghargaan, atau diskon.

**M-13 Asisten usaha (P1)**
Sebagai pemilik usaha, saya ingin bertanya "minggu ini paling laku apa?".

- Angka berasal dari fungsi backend dan disertai periode datanya.
- Jika data tidak tersedia, asisten mengatakannya.
- Asisten hanya bisa mengakses data toko milik pengguna.

### 4.2 Aplikasi Pembeli

**B-01 Peta sekitar (P0)**
Sebagai pembeli, saya ingin melihat jajanan yang buka di dekat saya.

- Penanda pertama tampil dalam 3 detik pada 4G di HP uji RAM 4 GB.
- Jika izin lokasi ditolak, pembeli bisa mencari area atau menggeser peta.
- Penjual keliling diperbarui maksimal 45 detik setelah berpindah saat online.

**B-02 Filter dan daftar (P0)**
Sebagai pembeli, saya ingin menyaring jajanan sesuai kebutuhan.

- Filter jarak, kategori, harga, buka sekarang, halal terverifikasi, dan rating dapat digabung.
- Tampilan daftar memuat hasil yang sama dengan peta.

**B-03 Detail toko (P0)**
Sebagai pembeli, saya ingin melihat menu sebelum berjalan ke sana.

- Menampilkan menu, harga, foto, ulasan, jarak, dan waktu lokasi terakhir diperbarui.
- Petunjuk arah membuka aplikasi peta di HP.

**B-04 Pesan ambil sendiri (P0)**
Sebagai pembeli, saya ingin memesan dahulu dan membayar saat mengambil.

- Harga dan ketersediaan diperiksa ulang di server.
- Pembeli bisa membatalkan sampai pesanan diterima penjual.
- Tiga kali tidak mengambil pesanan dalam 30 hari menghentikan sementara fitur pesan. **[ASUMSI]**

**B-05 Favorit dan notifikasi mendekat (P1)**
Sebagai pembeli, saya ingin tahu saat penjual favorit berada di sekitar saya.

- Bersifat opsional dan memakai titik pantau yang dipilih pembeli.
- Maksimal satu notifikasi per penjual per hari.

**B-06 Ulasan (P0)**
Sebagai pembeli, saya ingin menilai pesanan yang sudah diambil.

- Satu ulasan untuk satu pesanan selesai.
- Ulasan dapat dilaporkan. Penjual tidak dapat menghapusnya sendiri.

**B-07 Rekomendasi AI (P1)**
Sebagai pembeli, saya ingin mengetik "pedas di bawah 20 ribu".

- AI mengubah kalimat menjadi filter. Hasil diambil dari database.
- Semua hasil adalah menu yang ada, tersedia, dan sesuai batas harga.

### 4.3 Panel admin

**A-01 Verifikasi (P0):** setujui atau tolak profil, halal, PIRT, dan NIB dengan alasan.
**A-02 Moderasi (P0):** tangani laporan, sembunyikan ulasan, atau tangguhkan toko.
**A-03 Jejak audit (P0):** setiap tindakan admin mencatat pelaku, waktu, dan alasan.

## 5. Rumus bisnis

Semua uang disimpan sebagai rupiah bulat. Pembulatan dilakukan sekali pada hasil akhir.

- **Biaya bahan rata-rata** = (stok lama x biaya lama + jumlah beli x biaya beli) / (stok lama + jumlah beli). Stok minus dianggap nol.
- **HPP per porsi** = jumlah (pemakaian bahan x biaya per satuan) + kemasan + biaya produksi per porsi.
- **Saran harga** = HPP / (1 - target margin - potongan kanal), lalu dibulatkan ke atas ke kelipatan Rp500.
- **Laba harian** = omzet - HPP terjual - bahan terbuang - biaya lain hari itu.

Pembelian stok tidak langsung mengurangi laba harian karena sudah dihitung lewat HPP. Biaya produksi yang sudah masuk HPP juga tidak boleh dicatat lagi sebagai biaya lain.


| Contoh uji                              | Hasil                          |
| --------------------------------------- | ------------------------------ |
| HPP Rp9.000, margin 40%, tanpa potongan | Rp15.000                       |
| HPP Rp9.000, margin 40%, potongan 20%   | Rp22.500                       |
| Margin + potongan 100% atau lebih       | Ditolak dengan pesan kesalahan |

### Prediksi

- Hanya hari buka yang dihitung.
- 1-13 hari data: rata-rata semua hari buka.
- 14 hari atau lebih: rata-rata berbobot hingga 4 hari yang sama terakhir, dengan bobot 4, 3, 2, 1 dari yang terbaru.
- Tanpa data: jangan tampilkan prediksi.
- Rentang awal: 20% di bawah hingga 20% di atas nilai tengah. **[ASUMSI]**

## 6. Kebutuhan non-fungsional

- **Performa peta:** 30 fps dengan 50 penanda terlihat di HP RAM 4 GB.
- **Ukuran unduhan:** Mitra maksimal 25 MB dan Pembeli maksimal 40 MB. **[ASUMSI]**
- **Baterai:** lokasi keliling memakai maksimal 5% baterai per jam pada perangkat uji. **[ASUMSI]**
- **Akses:** teks minimal 16px di Mitra, area sentuh minimal 48px, dan kontras teks minimal 4,5:1.
- **Keamanan:** RLS aktif di semua tabel, kunci API hanya di backend, dan pembatasan permintaan pada OTP serta AI.
- **Ketersediaan AI:** gangguan AI tidak boleh menghentikan kasir, stok, atau pesanan.

## 7. Privasi

- Izin lokasi diminta setelah penjelasan dan saat fiturnya digunakan.
- Lokasi pembeli dikirim lewat isi permintaan, tidak ditulis di URL atau log.
- Hanya lokasi terakhir penjual keliling yang disimpan. Riwayat perjalanan tidak dibuat.
- Pengguna bisa menghapus akun dari aplikasi. Kebutuhan retensi catatan transaksi harus diperiksa ahli hukum. **[ASUMSI]**
- Data yang dikirim ke penyedia AI dibatasi pada kebutuhan fitur, tanpa nomor HP atau nama pembeli.
- Kepatuhan pada UU Pelindungan Data Pribadi harus diperiksa ahli hukum sebelum rilis.

## 8. Metrik

Target di bawah adalah titik awal **[ASUMSI]** dan disesuaikan setelah uji coba.


| Metrik                  | Definisi                                        | Target uji coba |
| ----------------------- | ----------------------------------------------- | --------------- |
| Mitra rutin             | Mencatat minimal 5 hari per minggu              | 40% mitra aktif |
| Galat prediksi          | Jumlah selisih mutlak / jumlah penjualan aktual | Di bawah 30%    |
| Konversi                | Pembeli yang memesan / yang membuka detail toko | 8%              |
| Retensi 30 hari Mitra   | Aktif kembali pada hari 28-30                   | 35%             |
| Retensi 30 hari Pembeli | Aktif kembali pada hari 28-30                   | 15%             |
| Jumlah pasokan          | Toko buka dalam 1 km pada jam ramai             | 10 toko         |

## 9. Risiko


| Risiko                                              | Dampak                          | Mitigasi                                                                   |
| --------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| Peta sepi saat awal                                 | Pembeli tidak kembali           | Mulai di satu area padat, daftarkan mitra sebelum membuka aplikasi pembeli |
| Sistem Android mematikan lokasi latar belakang      | Gerobak menghilang              | Uji di beberapa merek HP pada Tahap 0 dan beri panduan izin baterai        |
| MapLibre di React Native tidak mendukung penanda 3D | Peta kurang hidup               | MVP memakai ikon 2D; 3D ditinjau lagi setelah didukung                     |
| Mitra berhenti mencatat                             | Laba dan prediksi tidak berguna | Uji catat 3 ketukan dan suara di warung sungguhan                          |
| AI salah membaca nota                               | HPP salah                       | Konfirmasi wajib dan tanda pada bacaan ragu                                |
| Biaya OTP dan AI membesar                           | Margin bisnis habis             | Kuota per toko, pencatatan biaya, dan batas pengeluaran                    |
| Pesanan tidak diambil                               | Mitra rugi                      | Batas untuk pembeli berulang dan pembatalan yang jelas                     |
| Google Play menolak izin lokasi                     | Rilis tertunda                  | Tinjau kebijakan terbaru dan siapkan video penggunaan izin sejak Tahap 2   |

## 10. Di luar MVP

Kurir, payment gateway, penanda 3D, pinjaman modal, loyalty, iOS, dan marketplace bahan baku.

## 11. Pertanyaan terbuka

1. Area uji coba pertama di mana?
2. Prioritas awal penjual keliling atau warung tetap?
3. Bagaimana aplikasi menghasilkan pendapatan?
4. Siapa penyedia OTP, peta, pengubah suara ke teks, dan LLM? Berapa batas biayanya per bulan?
5. Siapa yang memverifikasi dokumen mitra dan berapa lama targetnya?
