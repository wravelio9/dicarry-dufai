import { suspendMerchant, type HistoryEvent, type Merchant } from '../merchants/model.ts'

export type ReportAction = 'contact' | 'suspend' | 'close' | 'resolve'

export type Report = {
  id: number
  merchantId: number
  kind: 'order' | 'price' | 'document'
  message: string
  /** Jumlah pembeli yang melapor. */
  reporters: number
  at: string
  status: 'new' | 'processing' | 'closed'
}

// [ASUMSI] Mulai tiga pelapor, tindakan yang disarankan adalah menangguhkan.
const SUSPEND_FROM = 3

/** Dua tindakan di kartu, yang disarankan di urutan kedua. `null` berarti tautan ke dokumen mitra. */
export function reportActions(report: Report, merchant: Merchant): [ReportAction | null, ReportAction] {
  if (report.status === 'processing') return [report.kind === 'document' ? null : 'contact', 'resolve']
  if (report.reporters >= SUSPEND_FROM && merchant.status !== 'suspended') return ['contact', 'suspend']
  return ['close', 'contact']
}

export const isOpen = (report: Report) => report.status !== 'closed'

export const handleReport = (report: Report, action: ReportAction): Report => ({
  ...report,
  status: action === 'contact' ? 'processing' : 'closed',
})

const titles: Record<Exclude<ReportAction, 'suspend'>, string> = {
  contact: 'Mitra dihubungi',
  close: 'Laporan ditutup',
  resolve: 'Laporan diselesaikan',
}

/** Setiap tindakan atas laporan juga masuk riwayat mitra (A-03). */
export function recordReport(merchant: Merchant, action: ReportAction, admin: string, reason: string, at: string): Merchant {
  if (action === 'suspend') return suspendMerchant(merchant, admin, reason, at)
  const event: HistoryEvent = { type: 'report', title: titles[action], note: `${admin}: ${reason.trim()}`, summary: titles[action], at }
  return { ...merchant, history: [event, ...merchant.history] }
}
