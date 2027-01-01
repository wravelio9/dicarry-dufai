# API: JajanRadar

## Aturan umum

- Autentikasi memakai JWT Supabase.
- Edge Functions berada di `/functions/v1`. Semua uang berupa integer rupiah dan waktu memakai ISO 8601 UTC.
- Koordinat pembeli dikirim lewat body `POST`, bukan URL.
- Permintaan yang membuat data membawa UUID dari klien supaya aman diulang.
- Fungsi memeriksa kepemilikan toko sendiri karena `service_role` melewati RLS.

Format error:

```json
{ "error": { "code": "MENU_UNAVAILABLE", "message": "Es teh sudah habis.", "field": "items[1]" } }
```

| HTTP | Arti |
|---|---|
| 400 | Input tidak valid |
| 401 / 403 | Belum masuk / tidak berhak |
| 404 | Tidak ditemukan |
| 409 | Status atau data berubah |
| 422 | AI tidak bisa membaca input |
| 429 | Kuota atau batas permintaan habis |
| 503 | Layanan luar sedang gangguan |

## Akses langsung lewat Supabase dengan RLS

| Data | Operasi |
|---|---|
| Menu | Baca publik; tambah dan ubah oleh pemilik |
| Bahan dan resep | Baca dan kelola oleh pemilik; stok serta biaya tidak bisa diubah langsung |
| Jam buka | Baca publik; kelola oleh pemilik |
| Pesanan, penjualan, biaya | Hanya baca oleh pihak terkait |
| Favorit | Kelola oleh pengguna |
| Laporan pelanggaran | Buat dan baca milik sendiri |

RPC: `nearby_merchants(lat, lng, radius_m)`, `my_menu_costs(target)`, dan `my_merchant_home()` (ringkasan Beranda Mitra: status toko, laba 7 hari, pesanan menunggu, stok tipis).
Autentikasi: Supabase Auth dengan OTP telepon.

## Edge Functions: Mitra

| Metode dan path | Fungsi | Kebutuhan |
|---|---|---|
| `POST /merchant-create` | Buat toko dan data privat | M-01 |
| `PATCH /merchant-profile` | Ubah profil; nama dan kategori bisa diperiksa ulang | M-01 |
| `POST /merchant-document` | Daftarkan dokumen yang sudah diunggah | M-01 |
| `POST /merchant-status` | Buka atau tutup toko | M-02 |
| `POST /merchant-location` | Perbarui lokasi keliling | M-02 |
| `POST /sales-sync` | Kirim hingga 50 transaksi | M-04 |
| `POST /sale-void` | Batalkan transaksi dan kembalikan stok | M-04 |
| `POST /order-transition` | Ubah status pesanan | M-05 |
| `POST /stock-movement` | Catat beli, terbuang, atau koreksi | M-06 |
| `POST /expense-sync` | Kirim biaya | M-07 |
| `POST /daily-report` | Ambil laporan satu tanggal | M-07 |
| `POST /pricing-calculate` | Hitung HPP dan saran harga | M-08 |
| `POST /forecast` | Prediksi produksi | M-10 |

### Contoh: `POST /sales-sync`

```json
{
  "merchant_id": "uuid",
  "sales": [{
    "id": "uuid-dari-hp",
    "payment": "tunai",
    "sold_at": "2026-12-28T12:15:00Z",
    "items": [{ "menu_id": "uuid", "qty": 2, "unit_price": 15000 }]
  }]
}
```

```json
{
  "results": [
    { "id": "uuid-dari-hp", "status": "saved", "total": 30000, "price_flagged": false }
  ]
}
```

Status per transaksi: `saved`, `already_saved`, atau `rejected` dengan alasan. Satu transaksi gagal tidak membatalkan yang lain.

### Contoh: `POST /pricing-calculate`

```json
{ "menu_id": "uuid", "target_margin": 0.4, "channel_fee": 0.2 }
```

```json
{ "cogs": 9000, "suggested_price": 22500, "complete": true, "missing_ingredients": [] }
```

## Edge Functions: Pembeli

| Metode dan path | Fungsi | Kebutuhan |
|---|---|---|
| `POST /order-create` | Periksa menu dan buat pesanan | B-04 |
| `POST /order-cancel` | Batalkan selama masih menunggu | B-04 |
| `POST /order-pickup-address` | Alamat tepat setelah pesanan diterima | B-04 |
| `POST /review-create` | Ulas pesanan selesai | B-06 |
| `POST /notification-area` | Simpan titik pantau yang dibulatkan | B-05 |
| `POST /device-token` | Daftarkan notifikasi | Umum |
| `POST /account-delete` | Hapus akun setelah konfirmasi OTP, termasuk berkas di Storage; akun mitra ditolak jika masih ada pesanan aktif | Privasi |

### Contoh: `POST /order-create`

```json
{
  "client_key": "uuid-dari-hp",
  "merchant_id": "uuid",
  "items": [{ "menu_id": "uuid", "qty": 2 }],
  "expected_total": 30000,
  "note": "Sambal dipisah"
}
```

Jika total server berbeda, respons `409 PRICE_CHANGED` memuat total baru dan pembeli harus mengonfirmasi lagi.

## Edge Functions: AI

| Metode dan path | Input | Hasil |
|---|---|---|
| `POST /ai-extract` | Path foto, audio, atau teks | Draf bahan atau transaksi |
| `POST /ai-confirm` | ID draf dan data yang sudah diperiksa | Data tersimpan |
| `POST /ai-copy` | ID menu dan jenis teks | 3 pilihan |
| `POST /ai-assistant` | Pertanyaan | Jawaban, sumber data, dan periode |
| `POST /ai-search` | Kalimat dan area pencarian | Filter dan menu dari database |

### Contoh hasil `POST /ai-extract`

```json
{
  "draft_id": "uuid",
  "items": [
    { "type": "purchase", "name": "Cabai", "qty": null, "unit": null, "total_cost": 30000, "needs_review": ["qty", "unit"] },
    { "type": "sale", "menu_id": "uuid", "name": "Ayam geprek", "qty": 5, "needs_review": [] }
  ]
}
```

### Kontrak adapter

```ts
interface AiProvider {
  extract<T>(input: AiInput, schema: Schema<T>, signal: AbortSignal): Promise<AiResult<T>>;
  generateText(input: TextInput, signal: AbortSignal): Promise<AiResult<string>>;
  transcribe(audio: Blob, signal: AbortSignal): Promise<AiResult<string>>;
}
```

`AiResult` memuat hasil, penyedia, model, dan jumlah pemakaian untuk dicatat.

## Edge Functions: Admin

| Metode dan path | Fungsi |
|---|---|
| `POST /admin-review-merchant` | Setujui, tolak, atau tangguhkan toko |
| `POST /admin-review-document` | Setujui atau tolak dokumen |
| `POST /admin-moderate-review` | Sembunyikan atau pulihkan ulasan |
| `POST /admin-resolve-report` | Selesaikan laporan |

Semua fungsi admin wajib menerima `reason` dan menulis `audit_logs`.

## Realtime

| Channel | Isi | Akses |
|---|---|---|
| `area:{geohash6}` | Lokasi, buka, dan tutup | Publik, hanya server yang mengirim |
| `merchant:{id}:orders` | Pesanan baru dan perubahan | Pemilik toko |
| `order:{id}` | Status pesanan | Pembeli dan pemilik toko |

Klien berlangganan ke area yang terlihat, maksimal 9 channel. Setelah koneksi kembali, klien mengambil ulang data karena pesan realtime bisa terlewat.

## Pekerjaan terjadwal

| Jadwal | Pekerjaan |
|---|---|
| Setiap menit | Ubah pesanan lewat batas menjadi kedaluwarsa |
| Setiap 5 menit | Tutup penjual keliling yang lokasinya diam lebih dari 60 menit |
| Setiap jam | Hapus draf AI, audio, dan foto sementara yang kedaluwarsa |
| Setiap hari | Hitung prediksi dan peringatan margin |

Penjual keliling yang lokasinya lebih dari 15 menit sudah hilang dari peta, tetapi status tokonya baru ditutup setelah 60 menit supaya gangguan sinyal singkat tidak mengganggu mitra.
