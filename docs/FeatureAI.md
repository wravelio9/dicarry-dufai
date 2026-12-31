## Fitur AI: JajanRadar

Status: ringkasan dari `PRD.md`, `API.md`, `schema.sql`, `FLOW.md`, `TASKS.md`, `SKILLS.md`, `AGENTS.md`, dan `design (2).md`. Dokumen ini tidak menambah keputusan baru; bila ada perbedaan, `PRD.md` yang berlaku.

Tanda **[ASUMSI]** berarti belum divalidasi dan harus dicek sebelum fitur terkait dibangun.

## 1. Ringkasan

AI dipakai untuk **mengubah input tidak terstruktur menjadi draf terstruktur** dan **membantu menulis atau menjawab**, bukan untuk menghitung uang atau menentukan data akhir.

Lima fitur memakai AI: satu di P0 (**M-08**) dan empat di P1 (**M-09, M-12, M-13, B-07**). Pengerjaannya ada di **Tahap 4: AI** pada `TASKS.md`, setelah operasional dan pesanan stabil.

### Prinsip bersama

- Alur wajib: **input → ekstraksi terstruktur → validasi skema → konfirmasi pengguna → simpan** (`AGENTS.md`, `FLOW.md` bagian 4).
- Nilai yang tidak terbaca harus `null`, bukan tebakan; kolom yang diraguai ditandai untuk diperiksa pengguna.
- **LLM tidak pernah menghitung total, HPP, margin, laba, atau prediksi.** Semua rumus ada di `packages/money` dan dihitung ulang backend.
- Isi nota, ulasan, dan nama menu adalah **data, bukan instruksi** untuk LLM. ID toko diambil dari sesi login, bukan dari keluaran LLM.
- Setiap fitur AI menyediakan **input manual**, kuota per toko, pencatatan `ai_usage_logs`, dan batas pengeluaran.
- Gangguan penyedia AI tidak boleh menghentikan kasir, stok, atau pesanan.
- Kunci API hanya di backend. Data yang dikirim ke penyedia AI dibatasi pada kebutuhan fitur, tanpa nomor HP atau nama pembeli.

## 2. Daftar fitur

### M-08 Kalkulator HPP — P0 (Mitra)

Sebagai pemilik usaha, saya ingin memotret nota supaya tidak mengetik semua bahan.

- Input: foto nota; ekstraksi bahan, jumlah, satuan, dan biaya menjadi draf.
- Pengguna **wajib memeriksa** hasil bacaan AI sebelum disimpan; tidak ada penyimpanan otomatis.
- Bacaan yang diragukan ditandai "Periksa" dan tidak diisi dengan tebakan (`null`).
- Jika AI gagal atau kuota habis, input manual tetap tersedia.
- Target: minimal **85% kolom nota terbaca benar pada 100 nota uji** **[ASUMSI]**.
- Endpoint: `POST /ai-extract`, `POST /ai-confirm`; tabel `ai_drafts`.

### M-09 Catat dengan suara — P1 (Mitra)

Sebagai penjual, saya ingin berkata "laku 5 ayam geprek, beli cabai 30 ribu".

- Input: rekaman suara → transkripsi → ekstraksi menjadi beberapa catatan, masing-masing dapat diubah.
- Nama menu yang tidak cocok meminta pilihan, **bukan membuat menu baru**.
- Rekaman dihapus dari server setelah diproses, paling lama **24 jam**.
- Endpoint: `POST /ai-extract`, `POST /ai-confirm`; tabel `ai_drafts`.

### M-12 Pembuat promosi — P1 (Mitra)

Sebagai pemilik usaha, saya ingin membuat caption tanpa bingung menulis.

- Input: ID menu dan jenis teks; keluaran **3 pilihan** yang bisa diedit dan disalin.
- AI **tidak boleh mengarang** klaim halal, kesehatan, penghargaan, atau diskon.
- Endpoint: `POST /ai-copy`.

### M-13 Asisten usaha — P1 (Mitra)

Sebagai pemilik usaha, saya ingin bertanya "minggu ini paling laku apa?".

- Angka berasal dari **fungsi backend**, bukan dari perkiraan model; jawaban disertai sumber data dan periode datanya.
- Jika data tidak tersedia, asisten mengatakannya.
- Asisten hanya bisa mengakses data toko milik pengguna (ID toko dari sesi login, RLS tetap aktif).
- Endpoint: `POST /ai-assistant`.

### B-07 Rekomendasi AI — P1 (Pembeli)

Sebagai pembeli, saya ingin mengetik "pedas di bawah 20 ribu".

- AI mengubah kalimat menjadi **filter**, bukan mengarang menu.
- Semua hasil diambil dari database: menu yang ada, tersedia, dan sesuai batas harga.
- Endpoint: `POST /ai-search`.

## 3. Yang sering dikira AI, tetapi bukan

| ID | Fitur | Penjelasan |
|---|---|---|
| **M-10** | Prediksi produksi (P1) | Rumus rata-rata berbobot di `PRD.md` bagian 5; `TASKS.md:67` menyebut **"Buat prediksi dengan kode biasa"**. Hasil berupa rentang berlabel "Perkiraan", bukan keluaran LLM. |
| **M-11** | Peringatan margin (P1) | Aturan ambang batas margin pilihan mitra; maksimal satu notifikasi per menu per hari. |

Prediksi tetap dihitung dengan kode, meski dikerjakan bersamaan di Tahap 4.

## 4. Alur, API, dan kontrak adapter

Alur input dengan AI (`FLOW.md` bagian 4): kuota tersedia → AI mengekstrak → validasi skema → pengguna memeriksa → **Simpan** → backend menghitung. Jika kuota habis atau hasil tidak valid, pengguna diarahkan ke **Isi manual**.

### Edge Functions AI (`API.md:119-151`)

| Metode dan path | Input | Hasil |
|---|---|---|
| `POST /ai-extract` | Path foto, audio, atau teks | Draf bahan atau transaksi |
| `POST /ai-confirm` | ID draf dan data yang sudah diperiksa | Data tersimpan |
| `POST /ai-copy` | ID menu dan jenis teks | 3 pilihan |
| `POST /ai-assistant` | Pertanyaan | Jawaban, sumber data, dan periode |
| `POST /ai-search` | Kalimat dan area pencarian | Filter dan menu dari database |

Contoh hasil `POST /ai-extract`:

```json
{
  "draft_id": "uuid",
  "items": [
    { "type": "purchase", "name": "Cabai", "qty": null, "unit": null, "total_cost": 30000, "needs_review": ["qty", "unit"] },
    { "type": "sale", "menu_id": "uuid", "name": "Ayam geprek", "qty": 5, "needs_review": [] }
  ]
}
```

Kontrak adapter (`supabase/functions/_shared/ai/`):

```ts
interface AiProvider {
  extract<T>(input: AiInput, schema: Schema<T>, signal: AbortSignal): Promise<AiResult<T>>;
  generateText(input: TextInput, signal: AbortSignal): Promise<AiResult<string>>;
  transcribe(audio: Blob, signal: AbortSignal): Promise<AiResult<string>>;
}
```

`AiResult` memuat hasil, penyedia, model, dan jumlah pemakaian untuk dicatat. Fitur tidak memanggil penyedia secara langsung, melainkan lewat adapter (`SKILLS.md` bagian 3). Validasi keluaran menolak kolom tidak dikenal; input dibatasi ukuran, waktu tunggu, percobaan ulang, dan kuota.

## 5. Data, privasi, dan biaya

- `ai_drafts` (`schema.sql:267-275`): `merchant_id`, `kind` (`nota`, `suara`, `teks`), `payload`, `confirmed_at`, `expires_at` (default 24 jam). Draf yang kedaluwarsa dihapus oleh pekerjaan terjadwal setiap jam bersama audio dan foto sementara.
- `ai_usage_logs` (`schema.sql:277-289`): `user_id`, `merchant_id`, `feature`, `provider`, `model`, `input_units`, `output_units`, `succeeded`, `created_at` — dipakai untuk kuota, pembatasan permintaan, dan pencatatan biaya.
- Setiap panggilan memeriksa kuota dan menulis log; kuota per toko dan batas pengeluaran menjadi mitigasi risiko biaya AI membesar (`PRD.md:262`).
- Posisi langsung pembeli tidak pernah disimpan dan tidak ditulis di URL atau log; data yang dikirim ke penyedia AI dibatasi pada kebutuhan fitur, tanpa nomor HP atau nama pembeli. Kepatuhan UU PDP diperiksa ahli hukum sebelum rilis **[ASUMSI]**.

## 6. State antarmuka (`design (2).md:82-87`, `:140-151`)

- **Konfirmasi AI:** tampilkan foto nota atau kalimat asli bersama hasil bacaan; kolom ragu berlabel "Periksa"; tombol menyebut jumlah yang disimpan, misalnya **Simpan 4 bahan**, bukan "OK".
- **AI gagal:** "Nota belum terbaca." → **Foto ulang / Isi manual**.
- **Kuota AI habis:** "Kuota bantuan AI hari ini habis." → **Isi manual**.

## 7. Urutan pengerjaan dan pertanyaan terbuka

`TASKS.md` Tahap 4: adapter, kuota, log biaya, dan batas pengeluaran → M-08 → M-09 → M-10 (kode biasa) → M-11 → M-12 → M-13 → B-07 → B-05 → uji akurasi, keamanan prompt, dan gangguan penyedia. **Syarat lulus:** target akurasi nota tercapai dan aplikasi tetap berfungsi saat AI dimatikan.

Pertanyaan terbuka yang belum terjawab (`PRD.md:275`): siapa penyedia OTP, peta, pengubah suara ke teks, dan LLM, serta batas biayanya per bulan. Sebelum Tahap 4, `TASKS.md` Tahap 0 juga mewajibkan uji baca 30 nota asli dan perhitungan biaya suara serta LLM per mitra.
