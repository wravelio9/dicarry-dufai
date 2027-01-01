import { strings } from '../strings.ts'
import {
  categories, KINDS, shortName,
  type DocumentType, type Food, type HistoryEvent, type Merchant, type MerchantDocument, type Status,
} from './model.ts'

// Data contoh, dipakai sampai panel admin tersambung ke Supabase.
type Sample = Omit<Merchant, 'id' | 'area' | 'joinedAt'>
type Case = Pick<Merchant, 'documents' | 'history'>

/** `time` memakai format "DD JJ:MM", semuanya Desember 2026. */
const at = (time: string) => `2026-12-${time.replace(' ', 'T')}`
const doc = (type: DocumentType, status: MerchantDocument['status'], submitted?: string): MerchantDocument => ({
  type, status, submittedAt: submitted && at(submitted),
})
const approvedDoc = (type: DocumentType, time: string, note = 'Nadia: nomor dan nama cocok'): HistoryEvent => ({
  type: 'approved', title: `${strings.document[type]} disetujui`, note, summary: `${shortName[type]} disetujui`, at: at(time),
})
const rejectedDoc = (type: DocumentType, time: string, summary: string, note = `Arif: ${summary.toLowerCase()}`): HistoryEvent => ({
  type: 'rejected', title: `${strings.document[type]} ditolak`, note, summary, at: at(time),
})
const submittedDoc = (type: DocumentType, time: string, verb = 'dikirim'): HistoryEvent => ({
  type: 'submitted', title: `${strings.document[type]} ${verb}`, note: 'Dikirim mitra', summary: 'Dokumen masuk', at: at(time),
})
const approvedProfile = (time: string): HistoryEvent => ({
  type: 'approved', title: 'Profil mitra disetujui', note: 'Nadia: data lengkap', summary: 'Profil disetujui', at: at(time),
})
const rejectedProfile = (time: string, summary: string): HistoryEvent => ({
  type: 'rejected', title: 'Profil mitra ditolak', note: `Arif: ${summary.toLowerCase()}`, summary, at: at(time),
})
const suspended = (time: string, summary: string): HistoryEvent => ({
  type: 'suspended', title: 'Mitra ditangguhkan', note: `Nadia: ${summary.toLowerCase()} pembeli`, summary, at: at(time),
})
/** Catatan diisi dari jenis dan kategori mitra saat data dirakit. */
const registered = (time: string): HistoryEvent => ({
  type: 'registered', title: 'Mendaftar sebagai mitra', note: '', summary: 'Mendaftar', at: at(time),
})

const featured: Sample[] = [
  {
    name: 'Geprek Bu Rini', food: 'chicken', kind: 'Keliling', status: 'approved',
    documents: [doc('halal', 'approved'), doc('nib', 'approved'), doc('pirt', 'pending', '29 08:00')],
    history: [
      approvedDoc('halal', '29 19:12'), submittedDoc('halal', '27 09:40', 'dikirim ulang'),
      rejectedDoc('halal', '26 16:05', 'Foto terpotong', 'Arif: foto terpotong, mohon foto ulang'),
      approvedProfile('20 11:48'), registered('19 20:17'),
    ],
  },
  {
    name: 'Batagor Mang Asep', food: 'soup', kind: 'Keliling', status: 'pending',
    documents: [doc('halal', 'pending', '27 10:25')], history: [submittedDoc('halal', '27 10:25'), registered('26 15:30')],
  },
  { name: 'Kue Cubit Kiki', food: 'cake', kind: 'Booth', status: 'pending', documents: [], history: [registered('28 13:05')] },
  {
    name: 'Martabak Mila', food: 'martabak', kind: 'Booth', status: 'rejected',
    documents: [doc('pirt', 'rejected')],
    history: [rejectedDoc('pirt', '29 14:20', 'Foto PIRT buram'), submittedDoc('pirt', '28 19:45'), registered('28 19:30')],
  },
  {
    name: 'Es Teh Senja', food: 'drink', kind: 'Booth', status: 'approved',
    documents: [doc('nib', 'approved')],
    history: [approvedProfile('20 09:15'), approvedDoc('nib', '19 16:40'), registered('18 11:00')],
  },
  {
    name: 'Dapur Mbah Ninik', food: 'home', kind: 'Usaha rumahan', status: 'approved',
    documents: [doc('pirt', 'approved'), doc('nib', 'approved')],
    history: [approvedDoc('nib', '18 10:30'), approvedDoc('pirt', '17 14:10'), approvedProfile('16 09:20'), registered('15 18:45')],
  },
  {
    name: 'Bakso Pak Darmi', food: 'soup', kind: 'Warung', status: 'suspended',
    documents: [doc('halal', 'approved')],
    history: [suspended('28 17:35', 'Lima laporan'), approvedDoc('halal', '12 13:00'), approvedProfile('11 10:15'), registered('10 19:25')],
  },
]

const foods: [string, Food][] = [
  ['Seblak', 'soup'], ['Ayam Bakar', 'chicken'], ['Es Cendol', 'drink'], ['Martabak', 'martabak'],
  ['Kue Lapis', 'cake'], ['Nasi Uduk', 'home'], ['Soto', 'soup'], ['Sate Ayam', 'chicken'],
  ['Kopi', 'drink'], ['Terang Bulan', 'martabak'], ['Donat', 'cake'], ['Gudeg', 'home'], ['Mie Ayam', 'soup'],
]
const owners = ['Bu Sari', 'Pak Joko', 'Mang Ujang', 'Mbak Dewi', 'Bu Tini', 'Pak Budi', 'Teh Lilis', 'Mas Yanto', 'Bu Wati', 'Kang Dedi', 'Bu Yuli', 'Pak Slamet']

const areas = ['Cempaka', 'Melati', 'Kenanga', 'Mawar', 'Anggrek']

/** Jumlah mitra tambahan per status, beserta contoh dokumen dan riwayatnya. */
const extras: [Status, number, Case[]][] = [
  ['rejected', 13, [
    { documents: [doc('nib', 'rejected')], history: [rejectedDoc('nib', '21 10:10', 'Nomor tidak cocok'), submittedDoc('nib', '20 08:30'), registered('20 08:15')] },
    { documents: [doc('halal', 'rejected')], history: [rejectedDoc('halal', '15 15:20', 'Masa berlaku habis'), submittedDoc('halal', '14 12:00'), registered('14 11:40')] },
    { documents: [], history: [rejectedProfile('12 09:05', 'Lokasi tidak jelas'), registered('11 20:50')] },
  ]],
  ['pending', 5, [
    { documents: [doc('halal', 'pending', '26 13:15')], history: [submittedDoc('halal', '26 13:15'), registered('25 17:20')] },
    { documents: [], history: [registered('26 08:40')] },
    { documents: [doc('nib', 'approved')], history: [approvedDoc('nib', '25 16:00'), registered('24 19:10')] },
  ]],
  ['suspended', 2, [
    { documents: [doc('nib', 'approved')], history: [suspended('22 18:25', 'Tiga laporan'), approvedDoc('nib', '09 11:30'), approvedProfile('08 10:00'), registered('07 14:45')] },
  ]],
  ['approved', 125, [
    { documents: [doc('halal', 'approved'), doc('nib', 'approved')], history: [approvedDoc('halal', '17 10:45'), approvedDoc('nib', '16 15:15'), approvedProfile('15 09:30'), registered('14 20:00')] },
    { documents: [doc('nib', 'approved')], history: [approvedDoc('nib', '14 13:25'), approvedProfile('13 10:10'), registered('12 18:30')] },
    { documents: [doc('pirt', 'approved'), doc('nib', 'approved')], history: [approvedDoc('pirt', '11 16:50'), approvedDoc('nib', '10 11:20'), approvedProfile('09 14:00'), registered('08 19:35')] },
    { documents: [doc('pirt', 'approved')], history: [approvedProfile('09 09:45'), approvedDoc('pirt', '08 15:55'), registered('07 12:10')] },
  ]],
]

const generated = extras
  .flatMap(([status, count, cases]) => Array.from({ length: count }, (_, i) => ({ status, ...cases[i % cases.length] })))
  .map((sample, i): Sample => {
    const [label, food] = foods[i % foods.length]
    return { ...sample, name: `${label} ${owners[i % owners.length]}`, food, kind: KINDS[i % KINDS.length] }
  })

export const sampleMerchants: Merchant[] = [...featured, ...generated].map((m, id) => ({
  ...m,
  id,
  area: areas[id % areas.length],
  documents: m.documents.map((d) => ({
    ...d,
    number: `Contoh-${String(id + 1).padStart(3, '0')}`,
    holder: m.name,
    // NIB tidak punya masa berlaku.
    validUntil: d.type === 'nib' ? undefined : '2029-05-12',
  })),
  joinedAt: m.history.find((e) => e.title === 'Profil mitra disetujui')?.at,
  history: m.history.map((e) => (e.type === 'registered' ? { ...e, note: `${m.kind}, ${categories[m.food].toLowerCase()}` } : e)),
}))

// Nama admin contoh, diganti dari sesi login nanti.
export const ADMIN = 'Nadia'
