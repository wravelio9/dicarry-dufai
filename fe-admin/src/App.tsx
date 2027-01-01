import { Activity, useState, useSyncExternalStore } from 'react'

import { Sidebar } from './components/Sidebar'
import { decide, reviewQueue, suspendMerchant, type Decision } from './merchants/model'
import { ADMIN, sampleMerchants } from './merchants/sample-data'
import { Approvals } from './pages/Approvals'
import { Dashboard } from './pages/Dashboard'
import { MerchantDetail } from './pages/MerchantDetail'
import { Reports } from './pages/Reports'
import { handleReport, recordReport, type Report, type ReportAction } from './reports/model'
import { sampleReports } from './reports/sample-data'

function subscribeHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function App() {
  const [merchants, setMerchants] = useState(sampleMerchants)
  const [reports, setReports] = useState(sampleReports)
  // shortcut: rute dibaca dari hash (#/persetujuan, #/laporan, #/mitra/ID), ganti ke router kalau rutenya bertambah banyak.
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash)
  const id = /^#\/mitra\/(\d+)$/.exec(hash)?.[1]
  const selected = merchants.find((m) => String(m.id) === id)

  const suspend = (target: number, reason: string) =>
    setMerchants((list) =>
      list.map((m) => (m.id === target ? suspendMerchant(m, ADMIN, reason, new Date().toISOString()) : m)),
    )

  const review = (target: number, decision: Decision) =>
    setMerchants((list) =>
      list.map((m) => (m.id === target ? decide(m, decision, ADMIN, new Date().toISOString()) : m)),
    )

  const handle = (report: Report, action: ReportAction, reason: string) => {
    setReports((list) => list.map((r) => (r.id === report.id ? handleReport(r, action) : r)))
    setMerchants((list) =>
      list.map((m) => (m.id === report.merchantId ? recordReport(m, action, ADMIN, reason, new Date().toISOString()) : m)),
    )
  }

  const page = hash === '#/persetujuan' ? 'approvals' : hash === '#/laporan' ? 'reports' : selected ? 'detail' : 'dashboard'
  const newReports = reports.filter((r) => r.status === 'new').length

  return (
    <div className="min-h-svh lg:flex">
      <Sidebar page={page} pending={reviewQueue(merchants).length} newReports={newReports} />
      {/* Dashboard tetap terpasang supaya filter dan halamannya tidak hilang saat kembali dari detail. */}
      <Activity mode={page === 'dashboard' ? 'visible' : 'hidden'}>
        <Dashboard merchants={merchants} newReports={newReports} />
      </Activity>
      {page === 'approvals' && <Approvals merchants={merchants} onDecide={review} />}
      {page === 'reports' && <Reports reports={reports} merchants={merchants} onHandle={handle} />}
      {selected && (
        <MerchantDetail key={selected.id} merchant={selected} onSuspend={(reason) => suspend(selected.id, reason)} />
      )}
    </div>
  )
}
