# Daftar Tugas: JajanRadar

Kerjakan berurutan. Tahap berikutnya dimulai setelah syarat lulus terpenuhi.

## Tahap 0: Validasi

- [ ] Wawancarai 10 mitra dan 10 pembeli di satu area calon uji coba
- [ ] Amati pencatatan transaksi saat jam ramai
- [ ] Pilih fokus awal: keliling atau warung tetap
- [ ] Uji lokasi latar belakang 2 jam di minimal 3 merek HP
- [ ] Uji MapLibre + Three.js dengan 50 penanda di HP RAM 4 GB
- [ ] Uji baca 30 nota asli
- [ ] Hitung biaya OTP, peta, suara, dan LLM per mitra
- [ ] Jawab pertanyaan terbuka di PRD

**Lulus jika:** ketiga uji teknis selesai dan setiap kegagalan punya keputusan pengganti.

## Tahap 1: Fondasi, toko, dan menu

- [ ] Buat monorepo, lint, test, dan CI
- [ ] Jalankan `schema.sql` sebagai migrasi pertama
- [ ] Tulis uji RLS akses silang
- [ ] Buat token desain dan komponen dasar
- [ ] Buat login OTP dengan pembatasan permintaan
- [ ] Buat pendaftaran dan profil Mitra (M-01)
- [ ] Buat pengelolaan menu (M-03)
- [ ] Buat verifikasi dan audit admin (A-01, A-03)
- [ ] Buat APK Android internal untuk kedua aplikasi

**Lulus jika:** mitra bisa mendaftar, disetujui admin, dan menunya terbaca oleh aplikasi pembeli.

## Tahap 2: Peta 2D dan lokasi

- [ ] Hubungkan tile peta yang berizin komersial beserta atribusinya
- [ ] Buat peta, cluster, daftar, dan filter (B-01, B-02)
- [ ] Buat pencarian area tanpa izin lokasi
- [ ] Buat detail toko dan petunjuk arah (B-03)
- [ ] Buat Buka/Tutup dan layanan lokasi (M-02)
- [ ] Buat realtime per area
- [ ] Tangani lokasi kedaluwarsa dan alamat usaha rumahan
- [ ] Periksa kebijakan lokasi Google Play

**Lulus jika:** pergerakan mitra uji tampil maksimal 45 detik dan lokasi hilang setelah tutup.

## Tahap 3: Operasional dan pesanan

- [ ] Buat paket `money` beserta contoh uji PRD
- [ ] Buat SQLite dan antrean sinkronisasi
- [ ] Buat kasir dan pembatalan transaksi (M-04)
- [ ] Buat bahan, resep, dan stok (M-06)
- [ ] Buat HPP manual dan saran harga (bagian M-08)
- [ ] Buat laporan harian (M-07)
- [ ] Buat pesanan di kedua aplikasi (M-05, B-04)
- [ ] Buat notifikasi pesanan
- [ ] Buat ulasan dan moderasi (B-06, A-02)
- [ ] Buat hapus akun

**Lulus jika:** 200 transaksi offline cocok dengan server dan satu pesanan selesai hanya membuat satu penjualan.

**Titik uji coba:** jalankan dengan 10-20 mitra selama 2 minggu sebelum Tahap 4.

## Tahap 4: AI

- [ ] Buat adapter, kuota, log biaya, dan batas pengeluaran
- [ ] Buat ekstraksi nota dan konfirmasi (M-08)
- [ ] Buat catat suara (M-09)
- [ ] Buat prediksi dengan kode biasa (M-10)
- [ ] Buat peringatan margin (M-11)
- [ ] Buat promosi (M-12)
- [ ] Buat asisten dengan fungsi data terbatas (M-13)
- [ ] Buat pencarian pembeli (B-07)
- [ ] Buat favorit dan notifikasi mendekat (B-05)
- [ ] Uji akurasi, keamanan prompt, dan gangguan penyedia

**Lulus jika:** target akurasi nota tercapai dan aplikasi tetap berfungsi saat AI dimatikan.

## Tahap 5: 3D dan rilis

- [ ] Buat 5 model GLB dengan dua tingkat detail
- [ ] Buat custom layer dan instancing
- [ ] Buat gerakan gerobak dan tampilan buka/tutup
- [ ] Buat perpindahan otomatis ke 2D
- [ ] Uji fps, memori, baterai, dan ukuran APK
- [ ] Uji TalkBack, font 200%, dan luar ruangan
- [ ] Tinjau privasi serta retensi data bersama ahli hukum
- [ ] Siapkan pemantauan error, cadangan data, dan uji pemulihan
- [ ] Siapkan halaman Google Play

**Lulus jika:** target 30 fps tercapai, mode 2D lengkap, dan semua kebutuhan P0 lulus uji.
