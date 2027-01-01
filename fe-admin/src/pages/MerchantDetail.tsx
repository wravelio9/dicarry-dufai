import { Ban, Check, Clock, ShieldCheck, Store, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { categories, dateTime, longDate, type HistoryType, type Merchant } from '../merchants/model'
import { button, dangerButton, FoodTile, PageHeader, Select, StatusPill } from '../components/ui'
import { strings } from '../strings'

const eventStyle: Record<HistoryType, { icon: LucideIcon; tone: string }> = {
  approved: { icon: Check, tone: 'bg-green-soft text-green-dark' },
  rejected: { icon: X, tone: 'bg-clay-soft text-danger' },
  submitted: { icon: Clock, tone: 'bg-cream text-green-dark' },
  registered: { icon: Store, tone: 'bg-cream text-green-dark' },
  suspended: { icon: Ban, tone: 'bg-clay-soft text-danger' },
}

const card = 'animate-enter rounded-2xl border border-line bg-card p-5'

type Props = { merchant: Merchant; onSuspend: (reason: string) => void }

export function MerchantDetail({ merchant, onSuspend }: Props) {
  const [action, setAction] = useState<HistoryType | 'all'>('all')
  const [reason, setReason] = useState('')
  const main = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  // Pindah halaman: mulai dari atas dan beri tahu pembaca layar lewat judulnya.
  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [])

  const actions = [...new Set(merchant.history.map((e) => e.type))]
  const events = merchant.history.filter((e) => action === 'all' || e.type === action)

  const profile = [
    [strings.profile.kind, merchant.kind],
    [strings.profile.category, categories[merchant.food]],
    [strings.profile.area, merchant.area],
    [strings.profile.joined, merchant.joinedAt ? longDate(merchant.joinedAt) : strings.notJoined],
  ]

  return (
    <main ref={main} className="min-w-0 flex-1 p-4 lg:px-8 lg:py-6">
      <PageHeader title={merchant.name}>
        <a href="#/" className="transition-colors hover:text-ink hover:underline">{strings.breadcrumb}</a>
      </PageHeader>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[25rem_minmax(0,1fr)]">
        <div className="grid gap-4">
          <section className={card} style={{ animationDelay: '60ms' }}>
            <div className="flex items-center gap-4">
              <FoodTile food={merchant.food} className="size-16 rounded-2xl" />
              <div>
                <h2 className="mb-1 font-title text-xl font-bold">{merchant.name}</h2>
                <StatusPill status={merchant.status} />
              </div>
            </div>
            <dl className="mt-3">
              {profile.map(([label, value]) => (
                <div key={label} className="flex min-h-12 items-center justify-between gap-4 border-b border-line">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={card} style={{ animationDelay: '120ms' }}>
            <h2 className="font-bold">{strings.documents}</h2>
            {merchant.documents.length === 0 && <p className="mt-2 text-muted">{strings.noDocuments}</p>}
            <ul>
              {merchant.documents.map(({ type, status }) => (
                <li key={type} className="flex min-h-15 items-center gap-3 border-b border-line last:border-b-0">
                  <span className="grid size-10 place-items-center rounded-xl bg-cream text-green-dark">
                    <ShieldCheck size={18} aria-hidden />
                  </span>
                  <span className="mr-auto font-bold">{strings.document[type]}</span>
                  <StatusPill status={status} />
                </li>
              ))}
            </ul>
          </section>

          {merchant.status === 'approved' && (
            <div className="grid animate-enter" style={{ animationDelay: '180ms' }}>
              <button type="button" className={dangerButton} onClick={() => dialog.current?.showModal()}>
                {strings.suspend}
              </button>
            </div>
          )}
        </div>

        <section className={card} style={{ animationDelay: '120ms' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-title text-xl font-bold">{strings.history}</h2>
            <Select
              label={strings.filterHistory}
              value={action}
              onChange={(value) => setAction(value as HistoryType | 'all')}
              className="h-11 rounded-xl bg-cream font-semibold transition-colors hover:bg-green-soft"
            >
              <option value="all">{strings.allActions}</option>
              {actions.map((type) => (
                <option key={type} value={type}>{strings.action[type]}</option>
              ))}
            </Select>
          </div>
          <ol key={action} aria-live="polite" className="mt-2">
            {events.map(({ type, title, note, at }, i) => {
              const { icon: Icon, tone } = eventStyle[type]
              return (
                <li
                  key={at}
                  className="flex min-h-20 animate-enter items-center gap-4 border-b border-line py-3 last:border-b-0"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${tone}`}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-x-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="font-bold">{title}</p>
                      <p className="wrap-anywhere text-muted">{note}</p>
                    </div>
                    <time dateTime={at} className="shrink-0 text-muted tabular-nums">{dateTime(at)}</time>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="suspend-title"
        onClose={() => setReason('')}
        className="m-auto w-[min(28rem,calc(100%-2rem))] translate-y-3 rounded-2xl bg-card p-6 text-ink opacity-0 transition-all transition-discrete duration-250 backdrop:bg-ink/40 open:translate-y-0 open:opacity-100 starting:open:translate-y-3 starting:open:opacity-0"
      >
        <form
          method="dialog"
          onSubmit={() => {
            onSuspend(reason)
            setAction('all')
          }}
        >
          <h2 id="suspend-title" className="font-title text-xl font-bold">{strings.suspendTitle(merchant.name)}</h2>
          <p className="mt-1 text-muted">{strings.suspendHint}</p>
          <label className="mt-4 block font-semibold">
            {strings.reason}
            <textarea
              required
              rows={3}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 block w-full resize-none rounded-xl border border-line bg-page p-3 font-normal transition-colors hover:border-chip"
            />
          </label>
          <div className="mt-4 flex items-center justify-end gap-2">
            <button type="button" className={`${button} h-12`} onClick={() => dialog.current?.close()}>{strings.cancel}</button>
            <button type="submit" className={dangerButton} disabled={!reason.trim()}>{strings.suspend}</button>
          </div>
        </form>
      </dialog>
    </main>
  )
}
