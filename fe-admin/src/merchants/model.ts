export const KINDS = ['Keliling', 'Booth', 'Warung', 'Usaha rumahan'] as const
export const STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const
export const PAGE_SIZE = 7

export type Kind = (typeof KINDS)[number]
export type Status = (typeof STATUSES)[number]
export type Food = 'chicken' | 'soup' | 'cake' | 'martabak' | 'drink' | 'home'

export type DocumentType = 'halal' | 'nib' | 'pirt'
export type MerchantDocument = { type: DocumentType; status: Exclude<Status, 'suspended'> }
export type HistoryType = 'approved' | 'rejected' | 'submitted' | 'registered' | 'suspended'
/** `summary` adalah versi pendek untuk kolom "Riwayat terakhir". */
export type HistoryEvent = { type: HistoryType; title: string; note: string; summary: string; at: string }

export type Merchant = {
  id: number
  name: string
  food: Food
  kind: Kind
  area: string
  /** Tanggal profil disetujui. */
  joinedAt?: string
  documents: MerchantDocument[]
  status: Status
  /** Terbaru di urutan pertama. */
  history: HistoryEvent[]
}

export type Filter = { status: Status | 'all'; kind: Kind | 'all'; query: string }

export function filterMerchants(list: Merchant[], { status, kind, query }: Filter) {
  const q = query.trim().toLowerCase()
  return list.filter(
    (m) =>
      (status === 'all' || m.status === status) &&
      (kind === 'all' || m.kind === kind) &&
      m.name.toLowerCase().includes(q),
  )
}

export const shortName: Record<DocumentType, string> = { halal: 'Halal', nib: 'NIB', pirt: 'PIRT' }

export function documentSummary(documents: MerchantDocument[]) {
  const names = (status: Status) => documents.filter((d) => d.status === status).map((d) => shortName[d.type]).join(', ')
  if (names('rejected')) return `${names('rejected')} ditolak`
  return names('approved') || (names('pending') ? `${names('pending')} diperiksa` : 'Belum ada')
}

export const isHalalPending = (m: Merchant) => m.documents.some((d) => d.type === 'halal' && d.status === 'pending')

export const shortDate = (at: string) => new Date(at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
export const longDate = (at: string) => new Date(at).toLocaleDateString('id-ID', { dateStyle: 'medium' })
export const dateTime = (at: string) => new Date(at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

/** Setiap tindakan admin mencatat pelaku, waktu, dan alasan (A-03). */
export function suspendMerchant(merchant: Merchant, admin: string, reason: string, at: string): Merchant {
  const event: HistoryEvent = { type: 'suspended', title: 'Mitra ditangguhkan', note: `${admin}: ${reason.trim()}`, summary: 'Ditangguhkan', at }
  return { ...merchant, status: 'suspended', history: [event, ...merchant.history] }
}

export const categories: Record<Food, string> = {
  chicken: 'Ayam dan nasi', soup: 'Makanan berkuah', cake: 'Kue', martabak: 'Martabak', drink: 'Minuman', home: 'Masakan rumahan',
}
