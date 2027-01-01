import { Activity, useState, useSyncExternalStore } from 'react'

import { Sidebar } from './components/Sidebar'
import { suspendMerchant } from './merchants/model'
import { ADMIN, sampleMerchants } from './merchants/sample-data'
import { Dashboard } from './pages/Dashboard'
import { MerchantDetail } from './pages/MerchantDetail'

function subscribeHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function App() {
  const [merchants, setMerchants] = useState(sampleMerchants)
  // shortcut: rute dibaca dari hash (#/mitra/ID), ganti ke router saat Persetujuan atau Laporan mitra dibuat.
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash)
  const id = /^#\/mitra\/(\d+)$/.exec(hash)?.[1]
  const selected = merchants.find((m) => String(m.id) === id)

  const suspend = (target: number, reason: string) =>
    setMerchants((list) =>
      list.map((m) => (m.id === target ? suspendMerchant(m, ADMIN, reason, new Date().toISOString()) : m)),
    )

  const pending = merchants.filter((m) => m.status === 'pending').length

  return (
    <div className="min-h-svh lg:flex">
      <Sidebar inDetail={selected !== undefined} pending={pending} />
      {/* Dashboard tetap terpasang supaya filter dan halamannya tidak hilang saat kembali dari detail. */}
      <Activity mode={selected ? 'hidden' : 'visible'}>
        <Dashboard merchants={merchants} />
      </Activity>
      {selected && (
        <MerchantDetail key={selected.id} merchant={selected} onSuspend={(reason) => suspend(selected.id, reason)} />
      )}
    </div>
  )
}
