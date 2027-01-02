# JajanRadar API

JajanRadar membantu penjual makanan kecil menjaga untung saat harga bahan naik, sekaligus membuat mereka ditemukan pembeli di sekitar.

> **Repository ini hanya berisi backend.** Aplikasi Mitra, Aplikasi Pembeli, dan Admin Web dikerjakan terpisah dan memakai API ini.
>
> **Status: belum ada kode endpoint.** Progresnya dicatat di [PROGRESS.md](PROGRESS.md), dan aturan untuk Claude Code ada di [CLAUDE.md](CLAUDE.md).

## Isi

- [Aplikasi yang memakai API](#aplikasi-yang-memakai-api)
- [Teknologi](#teknologi)
- [Pembayaran](#pembayaran)
- [Struktur folder](#struktur-folder)
- [Daftar endpoint](#daftar-endpoint)
- [Status pesanan](#status-pesanan)
- [Jumlah porsi menu](#jumlah-porsi-menu)
- [Format pencatatan](#format-pencatatan)
- [Konfirmasi hasil suara dan foto nota](#konfirmasi-hasil-suara-dan-foto-nota)
- [Agent Penjaga Untung](#agent-penjaga-untung)
- [Aturan yang harus dijaga](#aturan-yang-harus-dijaga)
- [Menjalankan project](#menjalankan-project)

## Aplikasi yang memakai API

| Aplikasi | Pengguna | Fungsi utama |
|---|---|---|
| **Mitra** (Android) | Penjual | Kasir, pesanan, stok, resep, pencatatan, laporan, agent AI |
| **Pembeli** (Android) | Pembeli | Peta jajanan, pesan, bayar, ambil pesanan, ulasan |
| **Admin** (web) | Tim pengelola | Verifikasi mitra, laporan pembeli, refund gagal, jejak audit |

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Node.js, Express, TypeScript |
| Validasi input | Zod |
| Test | Vitest dan Supertest |
| Database | Supabase (PostgreSQL + PostGIS) |
| Akses database | Prisma |
| Login OTP | Supabase Auth |
| Penyimpanan foto | Supabase Storage |
| Update langsung (status pesanan, lokasi live) | Supabase Realtime |
| Notifikasi | Firebase Cloud Messaging |
| AI | Gemini |
| Pembayaran | Midtrans (GoPay dan QRIS) untuk tes dan demo |

### Saat demo

| Layanan | Yang dipakai |
|---|---|
| OTP | Nomor uji Supabase dengan kode tetap, tanpa SMS |
| Pembayaran | Midtrans Sandbox, tanpa uang sungguhan |
| AI | Paket gratis Gemini, hanya dengan data contoh |

Penyedia OTP untuk rilis belum diputuskan.

## Pembayaran

| | Tes dan demo | Rilis |
|---|---|---|
| Layanan | Midtrans Sandbox | Sub-akun DOKU atau Xendit, belum dipilih |
| Metode | GoPay dan QRIS | Menyesuaikan layanan |
| Uang masuk ke | Tidak ada uang sungguhan | Saldo masing-masing penjual |
| Saldo penjual | Simulasi dari database, diberi label "Simulasi" | Saldo asli dari layanan |
| Pencairan | Tidak ada | Otomatis setiap hari, setelah pesanan selesai |

- Semua pemanggilan layanan pembayaran berada di `src/lib/payment.ts`. Modul lain tidak boleh memanggil Midtrans langsung, supaya layanannya mudah diganti.
- Uang pesanan baru masuk ke saldo penjual setelah pesanan `selesai` atau `hangus`.
- QRIS Sandbox dibayar lewat simulator Midtrans, bukan aplikasi e-wallet asli.
- Midtrans perlu alamat publik untuk mengirim webhook. Saat tes di laptop, pakai ngrok atau sejenisnya.
- Batas waktu pesanan diatur lewat environment variable, jadi bisa diperpanjang saat presentasi.

## Struktur folder

Setiap jenis endpoint punya folder sendiri di `src/modules`, dengan empat file: **route, controller, service, dan repo**.

```text
jajanradar-api/
├── prisma/
│   └── schema.prisma
├── supabase/
│   └── migrations/     # perubahan skema database
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.repo.ts
│   │   ├── users/
│   │   ├── stores/
│   │   ├── favorites/
│   │   ├── reviews/
│   │   ├── complaints/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── merchants/
│   │   ├── cashier/
│   │   ├── menus/
│   │   ├── ingredients/
│   │   ├── records/
│   │   ├── drafts/
│   │   ├── agent/
│   │   │   ├── agent.route.ts
│   │   │   ├── agent.controller.ts
│   │   │   ├── agent.service.ts
│   │   │   ├── agent.repo.ts
│   │   │   ├── agent.loop.ts
│   │   │   └── tools/
│   │   ├── reports/
│   │   └── admin/
│   ├── config/         # pembacaan environment variable
│   ├── validators/     # skema input, satu file per modul
│   ├── middlewares/    # cek login, cek role, penanganan error
│   ├── lib/            # koneksi Supabase, Prisma, pembayaran, AI, notifikasi
│   ├── money/          # rumus HPP, untung, dan simulasi harga
│   ├── types/          # tipe bersama, misalnya akun yang sedang login
│   ├── jobs/           # pekerjaan terjadwal
│   ├── routes.ts       # menggabungkan semua route ke /api/v1
│   ├── app.ts
│   └── server.ts
├── tests/
├── docs/               # petunjuk penggunaan layanan, dibuat di akhir
├── .env.example
├── CLAUDE.md
├── PROGRESS.md
├── package.json
└── tsconfig.json
```

### Tugas tiap file

Alurnya selalu satu arah:

```text
Request → route → controller → service → repo → Supabase
```

| File | Tugas | Yang tidak boleh dilakukan |
|---|---|---|
| `*.route.ts` | Menentukan path, method, dan middleware | Menulis logika |
| `*.controller.ts` | Membaca request, memanggil service, mengirim response | Mengakses database |
| `*.service.ts` | Validasi input, aturan bisnis, cek kepemilikan, perhitungan | Memakai `req` atau `res` |
| `*.repo.ts` | Membaca dan menyimpan data ke Supabase | Menentukan aturan bisnis |

Kalau satu modul butuh data modul lain, panggil **service** modul itu, bukan repo-nya.

### Menambah endpoint baru

1. Buat skema input di `src/validators`.
2. Tulis query di `*.repo.ts`.
3. Tulis aturan bisnis di `*.service.ts`.
4. Buat handler di `*.controller.ts`.
5. Daftarkan path di `*.route.ts`.
6. Kalau modulnya baru, daftarkan route-nya di `src/routes.ts`.
7. Tambahkan test untuk service.

## Daftar endpoint

Base URL: `/api/v1`

Semua error memakai bentuk yang sama:

```json
{ "error": { "code": "MENU_SOLD_OUT", "message": "Es teh sudah habis.", "field": "items[1]" } }
```

`field` hanya ada kalau error berasal dari satu isian. Kode yang bisa muncul di semua endpoint:

| Status | Kode | Artinya |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Isian salah atau body bukan JSON |
| 401 | `UNAUTHENTICATED` | Belum login, token kedaluwarsa, atau akun sudah dihapus |
| 403 | `FORBIDDEN` | Role tidak sesuai |
| 404 | `NOT_FOUND` | Endpoint tidak ada |
| 413 | `PAYLOAD_TOO_LARGE` | Data yang dikirim terlalu besar |
| 500 | `INTERNAL_ERROR` | Kesalahan di server |
| 503 | `AUTH_UNAVAILABLE` | Layanan login sedang tidak bisa dihubungi |

Endpoint yang butuh login memakai header `Authorization: Bearer <access_token>`.

### `auth`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/auth/otp/request` | Minta kode OTP |
| POST | `/auth/otp/verify` | Verifikasi OTP dan dapat token |
| POST | `/auth/refresh` | Perbarui token |
| POST | `/auth/logout` | Keluar |

### `users`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/me` | Lihat profil |
| PATCH | `/me` | Ubah profil |
| DELETE | `/me` | Hapus akun, ditolak kalau ada pesanan aktif |
| PATCH | `/me/settings` | Pengaturan notifikasi dan lokasi |
| PUT | `/me/notification-area` | Simpan titik pantau untuk notifikasi penjual favorit |
| DELETE | `/me/notification-area` | Hapus titik pantau |
| POST | `/me/devices` | Daftarkan perangkat untuk notifikasi |
| DELETE | `/me/devices/:deviceId` | Hapus perangkat |

### `stores`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/stores/nearby` | Toko terdekat beserta filternya |
| GET | `/stores/:storeId` | Detail toko |
| GET | `/stores/:storeId/menus` | Menu toko |
| GET | `/menus/:menuId` | Detail menu |
| GET | `/categories` | Kategori jajanan |
| GET | `/search` | Cari jajanan atau toko |

`/stores/nearby` memakai POST supaya lokasi pembeli tidak muncul di URL dan log.

### `favorites`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/me/favorites` | Daftar favorit |
| POST | `/me/favorites/:storeId` | Tambah favorit |
| DELETE | `/me/favorites/:storeId` | Hapus favorit |

### `reviews`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/stores/:storeId/reviews` | Ulasan toko |
| POST | `/orders/:orderId/review` | Ulas pesanan yang sudah selesai |

### `complaints`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/stores/:storeId/reports` | Laporkan toko |
| POST | `/reviews/:reviewId/reports` | Laporkan ulasan |
| POST | `/orders/:orderId/problems` | Tombol Pesanan bermasalah |

### `orders`

Untuk pembeli:

| Method | Path | Fungsi |
|---|---|---|
| POST | `/orders` | Kirim pesanan |
| GET | `/me/orders` | Riwayat pesanan |
| GET | `/orders/:orderId` | Status, kode ambil, dan sisa waktu |
| POST | `/orders/:orderId/cancel` | Batalkan sebelum membayar |
| POST | `/orders/:orderId/reorder` | Pesan lagi |

Untuk mitra:

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/orders` | Semua pesanan, bisa difilter per status |
| GET | `/merchant/orders/new` | Pesanan yang menunggu diterima |
| GET | `/merchant/orders/:orderId` | Detail pesanan |
| POST | `/merchant/orders/:orderId/accept` | Terima pesanan |
| POST | `/merchant/orders/:orderId/reject` | Tolak dengan alasan. Alasan "bahan habis" membuat menunya Habis |
| POST | `/merchant/orders/:orderId/start` | Mulai dibuat |
| POST | `/merchant/orders/:orderId/ready` | Tandai siap diambil |
| POST | `/merchant/orders/:orderId/handover` | Cek kode ambil dan serahkan |

### `payments`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/orders/:orderId/payments` | Buat pembayaran |
| GET | `/orders/:orderId/payments/:paymentId` | Cek status pembayaran |
| POST | `/payments/webhook` | Menerima kabar dari layanan pembayaran |
| GET | `/merchant/balance` | Saldo penjual dan riwayatnya, simulasi saat demo |

### `merchants`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/merchant/register` | Daftar jadi mitra |
| POST | `/merchant/documents` | Unggah KTP, foto toko, dan sertifikat halal |
| GET | `/merchant/store` | Profil toko dan status verifikasi |
| PATCH | `/merchant/store` | Ubah profil, jam buka, atau alamat |
| PATCH | `/merchant/store/status` | Buka atau tutup toko |
| PUT | `/merchant/store/location` | Perbarui lokasi live penjual keliling |
| GET | `/merchant/dashboard` | Data Beranda |
| GET | `/merchant/widget-summary` | Data widget HP |

### `cashier`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/cashier/menus` | Menu untuk halaman kasir |
| POST | `/merchant/cashier/sales` | Catat penjualan |
| GET | `/merchant/cashier/sales` | Riwayat penjualan |
| GET | `/merchant/cashier/sales/:saleId` | Detail penjualan |
| POST | `/merchant/cashier/sales/:saleId/void` | Batalkan transaksi dengan alasan |

### `menus`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/menus` | Daftar menu |
| POST | `/merchant/menus` | Tambah menu |
| PATCH | `/merchant/menus/:menuId` | Ubah menu atau harga |
| GET | `/merchant/menus/portion-suggestions` | Saran jumlah porsi sebelum mulai jualan |
| PATCH | `/merchant/menus/:menuId/portions` | Isi atau tambah jumlah porsi |
| DELETE | `/merchant/menus/:menuId` | Arsipkan menu |
| PUT | `/merchant/menus/:menuId/recipe` | Simpan resep dan takaran |
| GET | `/merchant/menus/:menuId/pricing` | HPP dan saran harga |

### `ingredients`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/ingredients` | Daftar bahan dan sisa stok |
| POST | `/merchant/ingredients` | Tambah bahan baru |
| GET | `/merchant/ingredients/:ingredientId` | Detail bahan |
| PATCH | `/merchant/ingredients/:ingredientId` | Ubah bahan |
| DELETE | `/merchant/ingredients/:ingredientId` | Arsipkan bahan |
| POST | `/merchant/ingredients/:ingredientId/stock-adjustments` | Koreksi jumlah stok |

`stock-adjustments` hanya untuk koreksi jumlah. Bahan yang baru dibeli dicatat lewat `/merchant/purchases` supaya harga belinya ikut tersimpan.

### `records`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/purchases` | Riwayat belanja bahan |
| POST | `/merchant/purchases` | Catat belanja bahan |
| GET | `/merchant/waste` | Riwayat bahan terbuang |
| POST | `/merchant/waste` | Catat bahan terbuang |
| GET | `/merchant/expenses` | Riwayat biaya lain |
| POST | `/merchant/expenses` | Catat biaya lain |

### `drafts`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/merchant/drafts/receipt` | Foto nota menjadi draf, belum menjadi catatan |
| POST | `/merchant/drafts/voice` | Rekaman suara menjadi draf, belum menjadi catatan |
| GET | `/merchant/drafts/:draftId` | Lihat draf dan kalimat konfirmasinya |
| PATCH | `/merchant/drafts/:draftId` | Koreksi draf, lalu kalimat konfirmasi dibuat ulang |
| POST | `/merchant/drafts/:draftId/confirm` | Penjual menyetujui, baru disimpan ke pencatatan |
| POST | `/merchant/drafts/:draftId/cancel` | Batalkan draf |

### `agent`

| Method | Path | Fungsi |
|---|---|---|
| POST | `/merchant/agent/end-day` | Tombol Selesai jualan hari ini |
| POST | `/merchant/agent/ask` | Tanya agent |
| GET | `/merchant/agent/runs/:runId` | Langkah dan hasil pemeriksaan agent |
| GET | `/merchant/agent/suggestions` | Daftar saran |
| POST | `/merchant/agent/suggestions/:suggestionId/approve` | Setujui pilihan |
| POST | `/merchant/agent/suggestions/:suggestionId/postpone` | Pilih "Nanti" |

### `reports`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/merchant/reports` | Laporan harian, bulanan, atau tahunan |
| POST | `/merchant/reports/export` | Ekspor ke Excel atau Google Sheets |

### `admin`

| Method | Path | Fungsi |
|---|---|---|
| GET | `/admin/summary` | Ringkasan |
| GET | `/admin/merchants` | Daftar pengajuan mitra |
| GET | `/admin/merchants/:storeId` | Data toko dan dokumennya |
| POST | `/admin/merchants/:storeId/approve` | Setujui |
| POST | `/admin/merchants/:storeId/request-revision` | Minta perbaikan |
| POST | `/admin/merchants/:storeId/reject` | Tolak dengan alasan |
| GET | `/admin/complaints` | Daftar laporan pembeli |
| GET | `/admin/complaints/:complaintId` | Detail laporan |
| POST | `/admin/complaints/:complaintId/resolve` | Abaikan, peringatkan, tutup toko, sembunyikan ulasan, atau kembalikan uang |
| GET | `/admin/refunds` | Refund yang gagal |
| POST | `/admin/refunds/:refundId/retry` | Ulangi refund |
| GET | `/admin/audit-logs` | Jejak audit |

## Status pesanan

```mermaid
stateDiagram-v2
  [*] --> menunggu_konfirmasi
  menunggu_konfirmasi --> menunggu_pembayaran: penjual menerima
  menunggu_konfirmasi --> ditolak: penjual menolak
  menunggu_konfirmasi --> dibatalkan: pembeli membatalkan
  menunggu_konfirmasi --> kedaluwarsa: lewat 5 menit
  menunggu_pembayaran --> dibayar: pembayaran berhasil
  menunggu_pembayaran --> dibatalkan: pembeli membatalkan
  menunggu_pembayaran --> kedaluwarsa: lewat 2 menit
  dibayar --> dibuat: penjual mulai
  dibuat --> siap: pesanan siap
  siap --> selesai: kode ambil cocok
  siap --> hangus: lewat batas ambil
  dibayar --> dikembalikan: admin mengembalikan uang
  dibuat --> dikembalikan: admin mengembalikan uang
  siap --> dikembalikan: admin mengembalikan uang
  hangus --> dikembalikan: admin mengembalikan uang
```

- Batas ambil adalah 60 menit setelah siap, atau sampai toko tutup kalau itu lebih dulu.
- Penjual tidak bisa membatalkan setelah menerima pesanan.
- Pembayaran yang masuk setelah pesanan kedaluwarsa dikembalikan otomatis.
- Pesanan `hangus` tidak mendapat refund otomatis, kecuali laporan pembeli dikabulkan admin.
- Pesanan `selesai` atau `hangus` membuat tepat satu catatan penjualan, karena uangnya diterima penjual dan bahannya sudah terpakai.
- Kalau pesanan `hangus` kemudian dikembalikan uangnya, catatan penjualannya dibatalkan.
- Pesanan bermasalah bisa dilaporkan sejak dibayar sampai sebelum `selesai`, termasuk saat `hangus`.
- Kalau ada masalah setelah dibayar, pembeli memakai Pesanan bermasalah dan admin yang memutuskan refund.

## Jumlah porsi menu

Semua menu wajib punya jumlah porsi.

1. Sebelum jualan, aplikasi mengisikan jumlah awal dari perkiraan penjualan dan stok. Penjual memakai atau mengubahnya.
2. Porsi ditahan saat pesanan dikirim dan dikembalikan kalau pesanannya batal.
3. Saat porsi hampir habis, backend menghitung porsi yang masih bisa dibuat dan mengirim notifikasi ke penjual.
4. Kalau penjual tidak menjawab, menu otomatis Habis saat porsinya 0.

```text
bahan tersedia = stok bahan
                 - bahan untuk sisa porsi semua menu
                 - bahan untuk pesanan yang masih berjalan
porsi tambahan = nilai terkecil dari (bahan tersedia / takaran per porsi), dibulatkan ke bawah
```

- Hitungan ini memakai rumus di backend, bukan AI.
- Backend menolak pesanan kalau porsinya tidak cukup, walaupun tampilan di HP pembeli belum diperbarui.
- Stok bahan berkurang saat menu terjual atau saat sisa porsi dibuang.
- Di akhir hari, sisa porsi dipilih penjual: belum dimasak, dijual besok, atau dibuang.

## Format pencatatan

Setiap catatan punya kolom sendiri. Tanggal dan sumber (kasir, aplikasi, suara, atau foto) selalu ikut disimpan.

| Catatan | Fungsi | Diisi penjual | Dihitung backend |
|---|---|---|---|
| **Penjualan** | Menu yang laku dan untungnya | Menu, porsi, pembayaran | Harga, total, HPP per porsi, untung kotor |
| **Belanja bahan** | Memantau harga bahan | Bahan, jumlah, total bayar | Harga satuan, harga sebelumnya, perubahan |
| **Bahan terbuang** | Kerugian dan penyebabnya | Bahan atau menu, jumlah, alasan | Nilai rugi |
| **Biaya lain** | Pengeluaran selain bahan | Kategori, keterangan, jumlah | - |

- Satuan, alasan, dan kategori dipilih dari daftar.
- Jumlah disimpan dalam satuan dasar: gram, mililiter, atau buah. Contohnya, 4 kg disimpan sebagai 4.000 g.
- AI mencocokkan nama dengan bahan dan menu yang sudah ada. Kalau ragu, AI bertanya dulu.
- Kolom yang tidak terbaca dikosongkan dan ditandai untuk diperiksa.

Hasil ekspor punya lima sheet: **Ringkasan, Penjualan, Belanja bahan, Bahan terbuang, dan Biaya lain**.

## Konfirmasi hasil suara dan foto nota

**Tidak ada hasil AI yang langsung masuk ke pencatatan.** AI selalu mengulang isinya dan menunggu persetujuan penjual.

1. Penjual mengirim suara atau foto nota.
2. AI membaca isinya dan membuat draf dengan status `menunggu_konfirmasi`.
3. Aplikasi menampilkan kalimat konfirmasi, misalnya: *"Aku catat 2 hal: cabai terbuang 200 g karena busuk, dan parkir Rp15.000. Sudah benar?"*
4. Penjual memilih **Simpan**, **Ubah**, atau **Batal**.
5. Kalau diubah, kalimat konfirmasi dibuat ulang dari data terbaru.
6. Setelah **Simpan**, data masuk ke pencatatan, lalu stok dan laporan diperbarui.

Contoh response draf:

```json
{
  "id": "uuid",
  "status": "menunggu_konfirmasi",
  "version": 1,
  "summary": "Aku catat 2 hal: cabai terbuang 200 g karena busuk, dan parkir. Nominal parkir belum jelas.",
  "items": [
    { "type": "waste", "ingredientId": "uuid", "name": "Cabai", "qty": 200, "unit": "g", "reason": "busuk", "needsReview": [] },
    { "type": "expense", "category": "transportasi", "description": "Parkir", "amount": null, "needsReview": ["amount"] }
  ]
}
```

- Kalimat konfirmasi disusun backend dari data draf, bukan ditulis bebas oleh AI, supaya sama persis dengan yang akan disimpan.
- Draf tidak bisa disimpan selama masih ada isi di `needsReview`.
- `confirm` membawa `version`. Kalau draf sudah berubah, penjual harus memeriksa lagi.
- Menekan **Simpan** dua kali tidak membuat catatan ganda.
- Draf yang tidak dikonfirmasi dalam 24 jam dihapus beserta foto atau rekamannya.
- Database ikut menolak catatan dari suara atau foto kalau drafnya belum dikonfirmasi.

## Agent Penjaga Untung

Agent mulai bekerja saat:

1. belanja bahan baru disimpan,
2. penjual bertanya, atau
3. penjual menekan **Selesai jualan hari ini**.

Agent memilih sendiri alat yang diperlukan, lalu memberi satu saran utama. Alatnya berada di `src/modules/agent/tools`.

| Alat | Fungsi |
|---|---|
| `getPriceHistory` | Membandingkan harga bahan dengan belanja sebelumnya |
| `getAffectedMenus` | Mencari menu yang terdampak |
| `getSalesHistory` | Membaca riwayat penjualan |
| `getStock` | Membaca sisa stok |
| `getSalesForecast` | Memperkirakan porsi untuk besok |
| `simulateOptions` | Membandingkan tahan harga, naikkan harga, atau kurangi isi |
| `createPricePlan` | Menyimpan saran untuk disetujui penjual |
| `checkResult` | Mengecek hasil keputusan setelah seminggu |

## Aturan yang harus dijaga

**Uang**
- Simpan rupiah sebagai bilangan bulat.
- Semua rumus berada di `src/money`. AI tidak menghitung angka.
- Harga rata-rata bahan = (stok lama × harga rata-rata lama + total belanja) / (stok lama + jumlah beli). Stok minus dianggap nol.
- HPP per porsi = jumlah (takaran × harga rata-rata bahan) + kemasan + biaya produksi, dibulatkan satu kali di akhir. HPP ditandai belum lengkap kalau menu belum punya resep atau ada bahan tanpa harga.
- Saran harga = HPP / (1 − target margin), dibulatkan ke atas ke kelipatan Rp500.
- Kurangi isi = semua bahan dikurangi dengan persen yang sama sampai target margin tercapai di harga sekarang. Persennya dibulatkan ke atas.
- Untung = penjualan − HPP yang terjual − bahan terbuang − biaya lain.
- Jangan percaya total yang dikirim aplikasi. Hitung ulang di backend.

**AI**
- Hasil foto dan suara tidak boleh masuk pencatatan sebelum penjual menekan Simpan.
- Harga tidak berubah tanpa persetujuan penjual.
- ID toko diambil dari akun yang login, bukan dari jawaban AI.
- Batasi jumlah langkah agent dan kuota pemakaian AI.
- Jangan mengirim foto KTP atau data pribadi ke Gemini.

**Akses data**
- Aplikasi mengambil dan mengubah data lewat API, bukan langsung ke tabel Supabase.
- Koneksi Prisma dari backend bisa melewati RLS, jadi service wajib mengecek kepemilikan data.
- RLS aktif di semua tabel tanpa policy, jadi aplikasi tidak bisa membuka tabel langsung.
- Update lewat Realtime hanya berisi ID dan status. Detailnya diambil lagi lewat API.
- Foto KTP disimpan di bucket privat dan hanya bisa dibuka admin lewat tautan sementara.

**Lokasi**
- Jangan menyimpan atau mencatat lokasi langsung pembeli.
- Lokasi live penjual keliling dihapus saat toko tutup.

**Pembayaran**
- Periksa keaslian setiap webhook.
- Webhook yang sama bisa datang lebih dari sekali, jadi prosesnya harus aman diulang.
- Pakai Midtrans Sandbox selama pengembangan dan demo.

### Pekerjaan terjadwal

| Waktu | Pekerjaan |
|---|---|
| Setiap menit | Menutup pesanan yang melewati batas konfirmasi, pembayaran, atau pengambilan |
| Setiap 5 menit | Menyembunyikan penjual keliling yang lokasinya tidak diperbarui |
| Pukul 04.00 waktu toko | Menutup hari jualan kalau penjual lupa |
| Setiap jam | Menghapus draf AI yang kedaluwarsa beserta filenya |
| Setiap hari | Mengecek keputusan harga yang sudah berjalan seminggu |

## Menjalankan project

Perintah berikut berlaku setelah Tahap 0 di `PROGRESS.md` selesai. Petunjuk lengkap mengambil API key dan memasang tiap layanan dibuat di `docs/SETUP.md` setelah semua endpoint selesai.

### Yang dibutuhkan

- Node.js versi LTS
- npm
- Supabase CLI
- Project Supabase, atau Docker kalau memakai Supabase lokal

### Langkah

```bash
git clone <url-repository>
cd jajanradar-api
npm install
cp .env.example .env
```

**Database lokal (Docker).** Isi bagian ini di `.env`:

```
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
DIRECT_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
SUPABASE_URL=http://127.0.0.1:54331
```

Nyalakan database. Saat pertama kali, perintah ini mengunduh image sekitar 750 MB dan langsung menjalankan semua migrasi:

```bash
npm run db:start
```

Perintah itu hanya menyalakan Postgres, belum termasuk login dan Storage. Matikan dengan `npm run db:stop`. Datanya tetap tersimpan.

**Project Supabase online.** Isi `.env` dengan data dari dashboard, lalu jalankan migrasi:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Setiap ada migrasi baru, jalankan di database lokal lalu perbarui Prisma:

```bash
npx supabase migration up
npx prisma db pull
npx prisma generate
```

Skema database hanya diubah lewat `supabase/migrations`. Jangan memakai `prisma migrate`, supaya sumber skemanya tetap satu.

Jalankan backend:

```bash
npm run dev
```

Perintah lain:

```bash
npm run lint
npm run typecheck
npm test
```

### Environment variable

`DATABASE_URL` dan ketiga variabel `SUPABASE_` wajib diisi. Kalau kosong atau salah, server tidak menyala dan menyebutkan nama variabelnya. Key layanan lain boleh kosong sampai fiturnya dipakai.

| Nama | Kegunaan |
|---|---|
| `PORT` | Port backend |
| `DATABASE_URL` | Koneksi database Supabase untuk aplikasi |
| `DIRECT_URL` | Koneksi langsung untuk perintah Prisma |
| `SUPABASE_URL` | Alamat project Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Key publik Supabase |
| `SUPABASE_SECRET_KEY` | Key rahasia, hanya untuk backend |
| `MIDTRANS_SERVER_KEY` | Membuat pembayaran dan memeriksa keaslian webhook |
| `MIDTRANS_IS_PRODUCTION` | `false` untuk Sandbox |
| `ORDER_ACCEPT_MINUTES` | Batas penjual menerima pesanan, bawaan 5 |
| `ORDER_PAYMENT_MINUTES` | Batas pembeli membayar, bawaan 2 |
| `ORDER_PICKUP_MINUTES` | Batas mengambil pesanan, bawaan 60 |
| `GEMINI_API_KEY` | Key Gemini |
| `FCM_SERVICE_ACCOUNT` | Mengirim notifikasi |
| `GOOGLE_SERVICE_ACCOUNT` | Ekspor ke Google Sheets |

### Login saat demo

1. Aktifkan login nomor HP di dashboard Supabase. Data penyedia SMS boleh diisi contoh.
2. Tambahkan nomor uji beserta kodenya untuk akun penjual, pembeli, dan admin.
3. Isi tanggal berlaku nomor uji sampai setelah demo selesai.

Jangan commit file `.env`. Key rahasia tidak boleh dipakai di aplikasi Mitra, Pembeli, atau Admin.
