import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { ReportCard } from '../components/ReportCard'
import { PageHeader } from '../components/ui'
import type { Merchant } from '../merchants/model'
import { isOpen, type Report, type ReportAction } from '../reports/model'
import { strings } from '../strings'

const text = strings.reports

type Props = { reports: Report[]; merchants: Merchant[]; onHandle: (report: Report, action: ReportAction, reason: string) => void }

export function Reports({ reports, merchants, onHandle }: Props) {
  const [notice, setNotice] = useState('')
  const [now] = useState(() => Date.now())
  const main = useRef<HTMLElement>(null)

  const open = reports.filter(isOpen)

  // Kalau tombol yang ditekan hilang bersama kartunya, fokus dikembalikan ke judul halaman.
  useEffect(() => {
    if (notice && document.activeElement === document.body) main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [notice])

  const handle = (report: Report, merchant: Merchant, action: ReportAction, reason: string) => {
    const update = () => {
      setNotice(text.action[action].done(merchant.name))
      onHandle(report, action, reason)
    }
    // Kartu yang tersisa bergeser halus ke tempat barunya. Browser lama langsung berpindah.
    if (document.startViewTransition) document.startViewTransition(() => flushSync(update))
    else update()
  }

  return (
    <main ref={main} className="min-w-0 flex-1 p-4 lg:px-8 lg:py-6">
      <PageHeader title={strings.nav.reports}>{text.subtitle}</PageHeader>

      <p role="status" className="mt-3 min-h-5 font-semibold text-green-dark">
        {notice && <span key={notice} className="block animate-enter">{notice}</span>}
      </p>

      {open.length > 0 ? (
        <ul className="mt-2 grid gap-5 xl:grid-cols-2">
          {open.map((report, i) => {
            const merchant = merchants.find((m) => m.id === report.merchantId)
            return (
              merchant && (
                <li key={report.id} className="animate-enter" style={{ animationDelay: `${60 + i * 60}ms`, viewTransitionName: `report-${report.id}` }}>
                  <ReportCard report={report} merchant={merchant} now={now} onHandle={(action, reason) => handle(report, merchant, action, reason)} />
                </li>
              )
            )
          })}
        </ul>
      ) : (
        <p className="mt-2 animate-enter rounded-2xl border border-line bg-card p-10 text-center text-muted">{text.empty}</p>
      )}
    </main>
  )
}
