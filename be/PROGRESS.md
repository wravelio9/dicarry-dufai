# Progres

Ada **102 endpoint** dalam 12 tahap. Kerjakan berurutan, satu per satu, sesuai aturan di [CLAUDE.md](CLAUDE.md).

Centang hanya kalau kodenya selesai serta lint, typecheck, dan test lulus.

## 0. Persiapan

- [x] Kerangka Express, TypeScript, lint, dan Vitest, termasuk `GET /health`
- [x] `.env.example` dan pengecekan environment variable saat server menyala
- [ ] Jalankan migrasi pertama di Supabase lokal, lalu hubungkan Prisma
- [ ] Penanganan error, validasi Zod, serta pengecekan login dan role
- [ ] `src/money`: HPP, harga rata-rata bahan, untung, simulasi harga, dan sisa porsi, lengkap dengan test
- [ ] Bucket Storage: dokumen dan nota privat, foto toko dan menu publik

## 1. Login dan akun

Modul: `auth`, `users`

- [ ] `POST /auth/otp/request`: minta kode OTP
- [ ] `POST /auth/otp/verify`: verifikasi OTP dan dapat token
- [ ] `POST /auth/refresh`: perbarui token
- [ ] `POST /auth/logout`: keluar
- [ ] `GET /me`: lihat profil
- [ ] `PATCH /me`: ubah profil
- [ ] `PATCH /me/settings`: pengaturan notifikasi dan lokasi
- [ ] `POST /me/devices`: daftarkan perangkat untuk notifikasi
- [ ] `DELETE /me/devices/:deviceId`: hapus perangkat

## 2. Pendaftaran mitra

Modul: `merchants`

- [ ] `GET /categories`: kategori jajanan
- [ ] `POST /merchant/register`: daftar jadi mitra
- [ ] `POST /merchant/documents`: unggah KTP, foto toko, dan sertifikat halal
- [ ] `GET /merchant/store`: profil toko dan status verifikasi
- [ ] `PATCH /merchant/store`: ubah profil, jam buka, atau alamat

## 3. Verifikasi oleh admin

Modul: `admin`

- [ ] `GET /admin/merchants`: daftar pengajuan mitra
- [ ] `GET /admin/merchants/:storeId`: data toko dan dokumennya
- [ ] `POST /admin/merchants/:storeId/approve`: setujui
- [ ] `POST /admin/merchants/:storeId/request-revision`: minta perbaikan
- [ ] `POST /admin/merchants/:storeId/reject`: tolak dengan alasan
- [ ] `GET /admin/audit-logs`: jejak audit

## 4. Toko buka dan lokasi

Modul: `merchants`

- [ ] `PATCH /merchant/store/status`: buka atau tutup toko
- [ ] `PUT /merchant/store/location`: perbarui lokasi live penjual keliling
- [ ] Pekerjaan terjadwal: sembunyikan penjual keliling yang lokasinya tidak diperbarui

## 5. Bahan, menu, dan resep

Modul: `ingredients`, `menus`

- [ ] `GET /merchant/ingredients`: daftar bahan dan sisa stok
- [ ] `POST /merchant/ingredients`: tambah bahan baru
- [ ] `GET /merchant/ingredients/:ingredientId`: detail bahan
- [ ] `PATCH /merchant/ingredients/:ingredientId`: ubah bahan
- [ ] `DELETE /merchant/ingredients/:ingredientId`: arsipkan bahan
- [ ] `POST /merchant/ingredients/:ingredientId/stock-adjustments`: koreksi jumlah stok
- [ ] `GET /merchant/menus`: daftar menu
- [ ] `POST /merchant/menus`: tambah menu
- [ ] `PATCH /merchant/menus/:menuId`: ubah menu atau harga
- [ ] `DELETE /merchant/menus/:menuId`: arsipkan menu
- [ ] `PUT /merchant/menus/:menuId/recipe`: simpan resep dan takaran
- [ ] `GET /merchant/menus/:menuId/pricing`: HPP dan saran harga
- [ ] `PATCH /merchant/menus/:menuId/portions`: isi atau tambah jumlah porsi

## 6. Kasir dan pencatatan

Modul: `cashier`, `records`

- [ ] `GET /merchant/cashier/menus`: menu untuk halaman kasir
- [ ] `POST /merchant/cashier/sales`: catat penjualan
- [ ] `GET /merchant/cashier/sales`: riwayat penjualan
- [ ] `GET /merchant/cashier/sales/:saleId`: detail penjualan
- [ ] `POST /merchant/cashier/sales/:saleId/void`: batalkan transaksi dengan alasan
- [ ] `POST /merchant/purchases`: catat belanja bahan
- [ ] `GET /merchant/purchases`: riwayat belanja bahan
- [ ] `POST /merchant/waste`: catat bahan terbuang
- [ ] `GET /merchant/waste`: riwayat bahan terbuang
- [ ] `POST /merchant/expenses`: catat biaya lain
- [ ] `GET /merchant/expenses`: riwayat biaya lain
- [ ] Notifikasi porsi hampir habis beserta hitungan sisa bahan

## 7. Suara dan foto nota

Modul: `drafts`

- [ ] `POST /merchant/drafts/receipt`: foto nota menjadi draf, belum menjadi catatan
- [ ] `POST /merchant/drafts/voice`: rekaman suara menjadi draf, belum menjadi catatan
- [ ] `GET /merchant/drafts/:draftId`: lihat draf dan kalimat konfirmasinya
- [ ] `PATCH /merchant/drafts/:draftId`: koreksi draf, lalu kalimat konfirmasi dibuat ulang
- [ ] `POST /merchant/drafts/:draftId/confirm`: penjual menyetujui, baru disimpan ke pencatatan
- [ ] `POST /merchant/drafts/:draftId/cancel`: batalkan draf
- [ ] Pekerjaan terjadwal: hapus draf kedaluwarsa beserta filenya

## 8. Agent Penjaga Untung

Modul: `agent`, `menus`

- [ ] `GET /merchant/menus/portion-suggestions`: saran jumlah porsi sebelum mulai jualan
- [ ] `POST /merchant/agent/ask`: tanya agent
- [ ] `GET /merchant/agent/runs/:runId`: langkah dan hasil pemeriksaan agent
- [ ] `GET /merchant/agent/suggestions`: daftar saran
- [ ] `POST /merchant/agent/suggestions/:suggestionId/approve`: setujui pilihan
- [ ] `POST /merchant/agent/suggestions/:suggestionId/postpone`: pilih "Nanti"
- [ ] `POST /merchant/agent/end-day`: tombol Selesai jualan hari ini
- [ ] Pemicu agent setelah belanja bahan baru
- [ ] Pekerjaan terjadwal: tutup hari jualan pukul 04.00
- [ ] Pekerjaan terjadwal: cek hasil keputusan harga setelah seminggu

## 9. Pembeli mencari jajanan

Modul: `stores`, `favorites`

- [ ] `POST /stores/nearby`: toko terdekat beserta filternya
- [ ] `GET /stores/:storeId`: detail toko
- [ ] `GET /stores/:storeId/menus`: menu toko
- [ ] `GET /menus/:menuId`: detail menu
- [ ] `GET /search`: cari jajanan atau toko
- [ ] `GET /me/favorites`: daftar favorit
- [ ] `POST /me/favorites/:storeId`: tambah favorit
- [ ] `DELETE /me/favorites/:storeId`: hapus favorit
- [ ] `PUT /me/notification-area`: simpan titik pantau untuk notifikasi penjual favorit
- [ ] `DELETE /me/notification-area`: hapus titik pantau
- [ ] Notifikasi penjual favorit mendekat

## 10. Pesanan dan pembayaran

Modul: `orders`, `payments`

- [ ] `POST /orders`: kirim pesanan
- [ ] `GET /me/orders`: riwayat pesanan
- [ ] `GET /orders/:orderId`: status, kode ambil, dan sisa waktu
- [ ] `POST /orders/:orderId/cancel`: batalkan sebelum membayar
- [ ] `GET /merchant/orders`: semua pesanan, bisa difilter per status
- [ ] `GET /merchant/orders/new`: pesanan yang menunggu diterima
- [ ] `GET /merchant/orders/:orderId`: detail pesanan
- [ ] `POST /merchant/orders/:orderId/accept`: terima pesanan
- [ ] `POST /merchant/orders/:orderId/reject`: tolak dengan alasan. Alasan "bahan habis" membuat menunya Habis
- [ ] `POST /orders/:orderId/payments`: buat pembayaran
- [ ] `GET /orders/:orderId/payments/:paymentId`: cek status pembayaran
- [ ] `POST /payments/webhook`: menerima kabar dari layanan pembayaran
- [ ] `POST /merchant/orders/:orderId/start`: mulai dibuat
- [ ] `POST /merchant/orders/:orderId/ready`: tandai siap diambil
- [ ] `POST /merchant/orders/:orderId/handover`: cek kode ambil dan serahkan
- [ ] `GET /merchant/balance`: saldo penjual dan riwayatnya, simulasi saat demo
- [ ] `POST /orders/:orderId/reorder`: pesan lagi
- [ ] Pekerjaan terjadwal: batas konfirmasi, pembayaran, dan pengambilan
- [ ] Refund otomatis untuk pembayaran yang terlambat

## 11. Ulasan, laporan, dan refund

Modul: `reviews`, `complaints`, `admin`

- [ ] `POST /orders/:orderId/review`: ulas pesanan yang sudah selesai
- [ ] `GET /stores/:storeId/reviews`: ulasan toko
- [ ] `POST /stores/:storeId/reports`: laporkan toko
- [ ] `POST /reviews/:reviewId/reports`: laporkan ulasan
- [ ] `POST /orders/:orderId/problems`: tombol Pesanan bermasalah
- [ ] `GET /admin/complaints`: daftar laporan pembeli
- [ ] `GET /admin/complaints/:complaintId`: detail laporan
- [ ] `POST /admin/complaints/:complaintId/resolve`: abaikan, peringatkan, tutup toko, sembunyikan ulasan, atau kembalikan uang
- [ ] `GET /admin/refunds`: refund yang gagal
- [ ] `POST /admin/refunds/:refundId/retry`: ulangi refund

## 12. Ringkasan dan laporan

Modul: `merchants`, `reports`, `admin`, `users`

- [ ] `GET /merchant/dashboard`: data Beranda
- [ ] `GET /merchant/widget-summary`: data widget HP
- [ ] `GET /merchant/reports`: laporan harian, bulanan, atau tahunan
- [ ] `POST /merchant/reports/export`: ekspor ke Excel atau Google Sheets
- [ ] `GET /admin/summary`: ringkasan
- [ ] `DELETE /me`: hapus akun, ditolak kalau ada pesanan aktif

## 13. Penutup

- [ ] Uji ulang semua dan cocokkan dengan README
- [ ] Buat `docs/SETUP.md`
- [ ] Pandu pemasangan layanan satu per satu
- [ ] Uji semua yang ada di daftar "Belum bisa diuji"

## Belum bisa diuji

Catat di sini endpoint yang membutuhkan key atau layanan asli.

| Endpoint | Yang dibutuhkan |
|---|---|
