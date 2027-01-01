import { strings } from '../strings.ts'

export const KINDS = ['Keliling', 'Booth', 'Warung', 'Usaha rumahan'] as const
export const STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const
export const PAGE_SIZE = 7

export type Kind = (typeof KINDS)[number]
export type Status = (typeof STATUSES)[number]
export type Food = 'chicken' | 'soup' | 'cake' | 'martabak' | 'drink' | 'home'

export type DocumentType = 'halal' | 'nib' | 'pirt'
export type MerchantDocument = {
  type: DocumentType
  status: Exclude<Status, 'suspended'>
  number?: string
  holder?: string
  validUntil?: string
  submittedAt?: string
}
/** Yang diputuskan admin: profil toko atau salah satu dokumennya. */
export type Subject = 'profile' | DocumentType
export type HistoryType = 'approved' | 'rejected' | 'submitted' | 'registered' | 'suspended' | 'report'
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

export const registeredAt = (m: Merchant) => m.history.findLast((e) => e.type === 'registered')?.at ?? ''

/** Dokumen diperiksa lebih dulu, profil belakangan. Mitra yang ditangguhkan tidak masuk antrean. */
export function pendingSubjects(m: Merchant): Subject[] {
  if (m.status === 'suspended') return []
  const documents = m.documents.filter((d) => d.status === 'pending').map((d) => d.type)
  return m.status === 'pending' ? [...documents, 'profile'] : documents
}

export function waitingSince(m: Merchant) {
  const [subject] = pendingSubjects(m)
  return m.documents.find((d) => d.type === subject)?.submittedAt ?? registeredAt(m)
}

/** Yang paling lama menunggu di urutan pertama. */
export const reviewQueue = (list: Merchant[]) =>
  list.filter((m) => pendingSubjects(m).length > 0).sort((a, b) => waitingSince(a).localeCompare(waitingSince(b)))

export function waitingLabel(since: string, now: number) {
  const hours = Math.max(1, Math.floor((now - new Date(since).getTime()) / 3_600_000))
  return hours < 24 ? `${hours} jam` : `${Math.floor(hours / 24)} hari`
}

export type Decision = { subject: Subject; approved: boolean; reason: string; detail?: string }

/** Keputusan atas hal yang sudah tidak menunggu diabaikan, jadi klik ganda tidak mencatat dua kali. */
export function decide(merchant: Merchant, { subject, approved, reason, detail }: Decision, admin: string, at: string): Merchant {
  if (!pendingSubjects(merchant).includes(subject)) return merchant
  const status = approved ? 'approved' : 'rejected'
  const name = subject === 'profile' ? 'Profil mitra' : strings.document[subject]
  const short = subject === 'profile' ? 'Profil' : shortName[subject]
  const note = [reason, detail ?? ''].map((part) => part.trim()).filter(Boolean)
  const event: HistoryEvent = {
    type: status,
    title: `${name} ${approved ? 'disetujui' : 'ditolak'}`,
    note: `${admin}: ${note.join('. ')}`,
    summary: approved ? `${short} disetujui` : reason.trim(),
    at,
  }
  const history = [event, ...merchant.history]
  if (subject === 'profile') return { ...merchant, status, joinedAt: approved ? at : merchant.joinedAt, history }
  return { ...merchant, documents: merchant.documents.map((d) => (d.type === subject ? { ...d, status } : d)), history }
}
