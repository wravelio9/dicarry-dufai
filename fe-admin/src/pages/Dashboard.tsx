import { Check, Flag, Search, ShieldCheck, Store } from 'lucide-react'
import { useState } from 'react'

import {
  documentSummary, filterMerchants, isHalalPending, KINDS, PAGE_SIZE, shortDate, STATUSES,
  type Filter, type Kind, type Merchant, type Status,
} from '../merchants/model'
import { newReports } from '../merchants/sample-data'
import { button, field, FoodTile, PageHeader, Select, StatusPill } from '../components/ui'
import { strings } from '../strings'

const noFilter: Filter = { status: 'all', kind: 'all', query: '' }

const { columns } = strings
const headers = [
  { label: columns.name, width: 'w-[27%]' },
  { label: columns.kind, width: 'w-[14%]' },
  { label: columns.documents, width: 'w-[16%]' },
  { label: columns.status, width: 'w-[14%]' },
  { label: columns.history, width: 'w-[21%]' },
]

export function Dashboard({ merchants }: { merchants: Merchant[] }) {
  const [filter, setFilter] = useState(noFilter)
  const [page, setPage] = useState(0)

  const found = filterMerchants(merchants, filter)
  const rows = found.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const countOf = (status: Status | 'all') => filterMerchants(merchants, { ...noFilter, status }).length
  const stats = [
    { label: strings.stats.approved, value: countOf('approved'), icon: Store, tone: 'bg-green-soft' },
    { label: strings.stats.pending, value: countOf('pending'), icon: ShieldCheck, tone: 'bg-clay-soft' },
    { label: strings.stats.halal, value: merchants.filter(isHalalPending).length, icon: Check, tone: 'bg-cream' },
    { label: strings.stats.reports, value: newReports, icon: Flag, tone: 'bg-cream' },
  ]

  const change = (next: Partial<Filter>) => {
    setFilter({ ...filter, ...next })
    setPage(0)
  }

  return (
    <main className="min-w-0 flex-1 p-4 lg:px-8 lg:py-6">
      <PageHeader title={strings.title}>{strings.subtitle}</PageHeader>

      <dl className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        {stats.map(({ label, value, icon: Icon, tone }, i) => (
          <div
            key={label}
            className={`flex animate-enter flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${tone}`}
            style={{ animationDelay: `${60 + i * 50}ms` }}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-green-dark">
              <Icon size={20} aria-hidden />
            </span>
            <div className="flex flex-col-reverse">
              <dt>{label}</dt>
              <dd className="font-title text-3xl leading-8 font-bold tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex animate-enter flex-wrap items-center justify-between gap-3" style={{ animationDelay: '220ms' }}>
        <div role="group" aria-label={strings.filterStatus} className="flex flex-wrap gap-2">
          {(['all', ...STATUSES] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter.status === value}
              onClick={() => change({ status: value })}
              className="h-11 rounded-full border border-line bg-card px-4 font-semibold transition hover:border-chip active:scale-97 aria-pressed:border-chip aria-pressed:bg-chip"
            >
              {value === 'all' ? strings.all : strings.status[value]}{' '}
              <span className="ml-1 font-normal tabular-nums">{countOf(value)}</span>
            </button>
          ))}
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <Select label={strings.filterKind} value={filter.kind} onChange={(kind) => change({ kind: kind as Kind | 'all' })} className={field}>
            <option value="all">{strings.allKinds}</option>
            {KINDS.map((kind) => (
              <option key={kind}>{kind}</option>
            ))}
          </Select>
          <div className="relative grow sm:grow-0">
            <Search size={16} aria-hidden className="pointer-events-none absolute top-3.5 left-4" />
            <input
              type="search"
              aria-label={strings.search}
              placeholder={strings.search}
              value={filter.query}
              onChange={(e) => change({ query: e.target.value })}
              className={`${field} w-full pr-4 pl-10 placeholder:text-muted sm:w-50`}
            />
          </div>
        </div>
      </div>

      <section
        aria-label={columns.name}
        className="mt-4 animate-enter overflow-x-auto rounded-2xl border border-line bg-card"
        style={{ animationDelay: '280ms' }}
      >
        {/* Tinggi = kepala 2.75rem + baris 3.875rem, supaya tepi bawah ikut bergerak halus saat jumlah baris berubah. */}
        <div
          className="min-w-230 overflow-hidden transition-[height] duration-300"
          style={{ height: `${2.75 + (rows.length || 3) * 3.875}rem` }}
        >
          <table className="w-full table-fixed border-separate border-spacing-0 text-left whitespace-nowrap">
            <thead className="bg-cream">
              <tr className="h-11">
                {headers.map(({ label, width }) => (
                  <th key={label} scope="col" className={`px-5 font-semibold ${width}`}>{label}</th>
                ))}
                <th scope="col"><span className="sr-only">{columns.action}</span></th>
              </tr>
            </thead>
            {/* Key baru membuat baris masuk lagi saat filter atau halaman berganti, tetapi tidak pada tiap ketikan. */}
            <tbody key={`${filter.status}-${filter.kind}-${page}`}>
              {rows.map((m, i) => (
                <tr
                  key={m.id}
                  className="group animate-enter transition-colors hover:bg-page *:h-15.5 *:border-b *:border-line *:px-5 last:*:border-b-0"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <td>
                    <div className="flex items-center gap-3 font-bold">
                      <FoodTile food={m.food} className="size-10 rounded-xl transition-transform group-hover:scale-105" />
                      <span className="truncate">{m.name}</span>
                    </div>
                  </td>
                  <td>{m.kind}</td>
                  <td>{documentSummary(m.documents)}</td>
                  <td><StatusPill status={m.status} /></td>
                  <td className="truncate text-muted">{m.history[0].summary}, {shortDate(m.history[0].at)}</td>
                  <td className="text-right">
                    <a
                      href={`#/mitra/${m.id}`}
                      aria-label={strings.viewOf(m.name)}
                      className="-mx-3 inline-block rounded-lg px-3 py-2.5 font-bold text-green-dark transition hover:bg-green-soft active:scale-97"
                    >
                      {strings.view}
                    </a>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr className="animate-enter">
                  <td colSpan={6} className="h-46.5 text-center">
                    <p className="mb-3 text-muted">{strings.empty}</p>
                    <button type="button" className={button} onClick={() => change(noFilter)}>{strings.reset}</button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="mt-4 flex animate-enter flex-wrap items-center justify-between gap-3" style={{ animationDelay: '340ms' }}>
        <p role="status" className="text-muted tabular-nums">{strings.showing(rows.length, found.length)}</p>
        <div className="flex gap-2">
          <button type="button" className={button} disabled={page === 0} onClick={() => setPage(page - 1)}>
            {strings.previous}
          </button>
          <button type="button" className={button} disabled={(page + 1) * PAGE_SIZE >= found.length} onClick={() => setPage(page + 1)}>
            {strings.next}
          </button>
        </div>
      </footer>
    </main>
  )
}
