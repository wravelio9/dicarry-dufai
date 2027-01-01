# JajanRadar Admin

Panel web untuk admin JajanRadar: memeriksa mitra dan dokumennya, serta menangani laporan pembeli. Dibuat dengan React, Vite, dan Tailwind CSS.

Semua halaman sudah bisa dicoba, tetapi **datanya masih contoh**. Panel ini belum tersambung ke Supabase dan belum punya login, jadi setiap perubahan hilang saat halaman dimuat ulang.

Dokumen produk ada di [docs](../docs): [PRD](../docs/PRD.md) (bagian 4.3), [alur](../docs/FLOW.md), [kontrak API](../docs/API.md), dan [aturan kode](../docs/AGENTS.md).

## Menjalankan

Yang dibutuhkan: Node.js 24.

```bash
git clone https://github.com/wravelio9/dicarry-dufai.git
cd dicarry-dufai/fe-admin
npm ci
npm run dev
```

Buka <http://localhost:5173>. Kalau port itu sedang dipakai, Vite memakai port berikutnya dan menampilkan alamatnya di terminal. Tidak perlu `.env`, login, atau Docker.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan muat ulang otomatis |
| `npm run build` | Cek tipe, lalu build ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm run lint` | ESLint |
| `npm test` | Unit test untuk aturan mitra dan laporan |
| `npm run test:e2e` | Tes Playwright di browser |

## Testing

Sebelum menjalankan tes Playwright untuk pertama kali, unduh browsernya:

```bash
npx playwright install chromium
```

`npm run test:e2e` membuat build dan menyalakan server di port 5199 sendiri, jadi pastikan port itu kosong. Kalau ada tes yang gagal, buka laporannya dengan `npx playwright show-report`.

Tes memakai `test` dari [e2e/app.ts](e2e/app.ts), bukan langsung dari Playwright. Jamnya dikunci ke 30 Desember 2026 supaya teks seperti "1 hari lalu" tidak berubah, dan error di console menggagalkan tes.

Sebelum membuat pull request, jalankan `npm run lint`, `npm run build`, `npm test`, dan `npm run test:e2e`.

## Halaman

| Alamat | Halaman | Isi |
|---|---|---|
| `#/` | Dashboard | Ringkasan dan daftar semua mitra |
| `#/mitra/ID` | Detail mitra | Profil, dokumen, riwayat, dan penangguhan |
| `#/persetujuan` | Persetujuan | Antrean profil dan dokumen yang menunggu keputusan |
| `#/laporan` | Laporan mitra | Laporan pembeli yang belum selesai |

## Struktur

```text
src/
  App.tsx        rute, data, dan semua perubahan data
  strings.ts     teks antarmuka
  index.css      warna, font, dan animasi
  pages/         satu file per halaman
  components/    ui.tsx berisi komponen dasar, sisanya bagian halaman
  merchants/     model.ts (tipe dan aturan), sample-data.ts (data contoh)
  reports/       susunannya sama dengan merchants/
e2e/             tes Playwright
```

`App.tsx` menyimpan daftar mitra dan laporan, lalu mengirimnya ke halaman lewat props. Halaman tidak mengubah data sendiri. Halaman memanggil fungsi dari `App.tsx`, yang memakai aturan di `merchants/model.ts` dan `reports/model.ts`. Aturan itu fungsi biasa tanpa React, jadi bisa dites langsung.

## Aturan yang perlu dijaga

- **Setiap tindakan admin wajib punya alasan** dan tercatat di riwayat mitra (A-03). Untuk tindakan baru, pakai [ReasonDialog](src/components/ReasonDialog.tsx).
- **Dokumen dan profil diputuskan terpisah.** Menyetujui sertifikat halal tidak otomatis menyetujui profil mitranya.
- **Teks antarmuka** ditulis di `strings.ts` dalam bahasa Indonesia. Nama di kode memakai bahasa Inggris.
- **Warna** diambil dari token di `index.css`, yang nilainya sama dengan `fe-mitra/src/theme.ts`. Kalau salah satu berubah, ubah keduanya.
- **Animasi** memakai kelas `animate-enter` dan kurva `ease-out` yang sudah ada. Animasi otomatis mati saat "kurangi gerakan" aktif di perangkat.
- **File yang dimuat `npm test`** (`model.ts`, `sample-data.ts`, dan `strings.ts`) harus diimpor dengan akhiran `.ts` dari sesamanya, karena Node menjalankannya tanpa Vite.

## Menambah halaman

1. Buat komponennya di `src/pages/`, dengan `PageHeader` dari `ui.tsx`.
2. Tambahkan alamatnya ke `page` di `App.tsx`, lalu tampilkan halamannya di sana.
3. Tambahkan tautannya di `Sidebar.tsx`, termasuk di tipe `page`.
4. Tambahkan alamatnya ke daftar di `e2e/tampilan.spec.ts`, supaya lebar 360px dan "kurangi gerakan" ikut dites.

## Menyambungkan ke backend

Data contoh masuk lewat `sampleMerchants`, `sampleReports`, dan `ADMIN` di `App.tsx`. `ADMIN` juga dipakai di `ui.tsx` untuk nama di pojok kanan atas. Ketiganya perlu diganti dengan data Supabase dan sesi login.

| Fungsi di `App.tsx` | Edge Function di [API.md](../docs/API.md) |
|---|---|
| `suspend` | `admin-review-merchant` |
| `review` untuk profil | `admin-review-merchant` |
| `review` untuk dokumen | `admin-review-document` |
| `handle` untuk menutup atau menyelesaikan laporan | `admin-resolve-report` |
| `handle` untuk menangguhkan mitra | `admin-review-merchant`, lalu `admin-resolve-report` |
| `handle` untuk menghubungi mitra | Belum ada |

Yang belum cocok dengan [schema.sql](../docs/schema.sql) dan perlu diputuskan dulu:

- Tabel `reports` belum menyimpan jenis laporan dan status "Diproses". Jumlah pelapor juga harus dihitung dari beberapa baris.
- Tabel `merchant_documents` belum menyimpan nama di dokumen dan masa berlaku, padahal keduanya tampil di Persetujuan.
- Belum ada kolom untuk Area mitra, yang tampil di halaman detail dan saat memeriksa profil.
- Skema mengenal dokumen `bpom`, sedangkan panel ini baru mengenal halal, NIB, dan PIRT.
- Batas 3 pelapor untuk menyarankan penangguhan masih asumsi (`SUSPEND_FROM` di `reports/model.ts`).

## Belum tersedia

- Login admin dan moderasi ulasan (bagian dari A-02)
- Mengaktifkan kembali mitra yang ditangguhkan
- Foto dokumen asli dan gambar makanan, yang sekarang masih gambar contoh dan ikon
- Pengiriman pesan dari "Hubungi mitra", yang sekarang hanya dicatat di riwayat
