# SKILLS.md: JajanRadar

Prosedur untuk pekerjaan yang berulang. Pilih skill yang sesuai sebelum mulai coding.

## 1. Menambah tabel atau kolom

**Gunakan saat:** mengubah database.

1. Buat migrasi baru. Jangan mengubah migrasi yang sudah dijalankan.
2. Tambahkan constraint, foreign key, dan indeks untuk query yang dipakai.
3. Aktifkan RLS dan tentukan hak akses per kolom jika ada data sensitif.
4. Uji sebagai pemilik, pemilik toko lain, pembeli, anonim, dan admin.
5. Buat ulang tipe TypeScript.

**Selesai jika:** toko A tidak bisa membaca atau mengubah data privat toko B.

## 2. Mengubah perhitungan uang

**Gunakan saat:** menyentuh HPP, harga, margin, atau laba.

1. Cocokkan dengan rumus di PRD bagian 5.
2. Tulis contoh uji dengan angka nyata dan kasus tepi: nol, stok minus, serta margin 100%.
3. Ubah hanya `packages/money`.
4. Jalankan uji yang sama di klien dan Edge Function.

**Selesai jika:** kedua lingkungan menghasilkan angka yang identik.

## 3. Menambah fitur AI

**Gunakan saat:** membuat ekstraksi, rekomendasi, teks, atau asisten.

1. Tentukan skema keluaran dan pilihan manual jika AI gagal.
2. Tambahkan fungsi pada adapter, bukan memanggil penyedia dari fitur.
3. Batasi ukuran input, waktu tunggu, percobaan ulang, dan kuota.
4. Validasi keluaran. Tolak kolom tidak dikenal.
5. Simpan sebagai draf sampai pengguna mengonfirmasi.
6. Uji dengan input buram, bahasa campuran, angka seperti "30 rb", dan teks yang mencoba memberi instruksi ke AI.

**Selesai jika:** data yang salah tidak bisa tersimpan tanpa konfirmasi pengguna.

## 4. Menambah aksi offline

**Gunakan saat:** Mitra harus bisa bekerja tanpa sinyal.

1. Buat UUID di perangkat.
2. Simpan data dan antrean dalam satu transaksi SQLite.
3. Kirim berurutan dan ulangi dengan jeda bertambah.
4. Server memakai UUID untuk mencegah duplikat.
5. Pisahkan kegagalan sementara dari data yang perlu diperbaiki pengguna.
6. Uji: aplikasi ditutup saat mengirim, respons hilang, jam HP salah, dan antrean 200 transaksi.

**Selesai jika:** jumlah dan total di HP sama dengan server.

## 5. Mengubah pelacakan lokasi

**Gunakan saat:** menyentuh status buka atau lokasi keliling.

1. Tampilkan alasan sebelum meminta izin.
2. Gunakan foreground service Android dengan notifikasi.
3. Terapkan interval dan jarak minimum dari PRD.
4. Hentikan layanan dan hapus lokasi server saat tutup.
5. Uji 2 jam dengan layar mati di beberapa merek HP dan catat baterai.
6. Periksa kebijakan Google Play terbaru sebelum rilis.

**Selesai jika:** tidak ada lokasi baru setelah toko ditutup.

## 6. Menambah penanda 3D

**Gunakan saat:** membuat atau mengganti model Three.js.

1. Buat ikon 2D pengganti lebih dahulu.
2. Buat dua tingkat detail sesuai batas di `design.md`.
3. Gabungkan tekstur ke atlas dan kompres GLB.
4. Gunakan `InstancedMesh` dan ubah koordinat lewat Mercator MapLibre relatif terhadap titik asal lokal supaya presisi terjaga.
5. Uji 50 penanda, pindah layar berulang, dan kehilangan konteks WebGL.

**Selesai jika:** target fps tercapai dan memori kembali stabil setelah keluar dari peta.

## 7. Mengubah status pesanan

**Gunakan saat:** menyentuh alur pesanan.

1. Perbarui diagram di `FLOW.md`.
2. Ubah state machine di `packages/domain`.
3. Kunci baris pesanan di database selama perubahan.
4. Uji dua perubahan yang terjadi bersamaan.
5. Pastikan pesanan selesai membuat tepat satu penjualan.

**Selesai jika:** transisi yang tidak tercantum selalu ditolak.
