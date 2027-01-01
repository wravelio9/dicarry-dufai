import type { Report } from './model.ts'

// Data contoh, dipakai sampai panel admin tersambung ke Supabase. `merchantId` mengikuti urutan sampleMerchants.
export const sampleReports: Report[] = [
  { id: 0, merchantId: 3, kind: 'order', message: 'Pesanan sudah dibayar, tetapi toko tutup saat didatangi.', reporters: 3, at: '2026-12-29T20:00', status: 'new' },
  { id: 1, merchantId: 2, kind: 'price', message: 'Harga di tempat berbeda dengan harga di aplikasi.', reporters: 1, at: '2026-12-29T18:00', status: 'new' },
  { id: 2, merchantId: 6, kind: 'document', message: 'Label halal terpasang, tetapi sertifikatnya sudah habis masa berlaku.', reporters: 2, at: '2026-12-27T12:00', status: 'processing' },
]
