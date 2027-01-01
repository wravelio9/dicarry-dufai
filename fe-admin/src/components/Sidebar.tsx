import { Flag, House, ShieldCheck, Soup } from 'lucide-react'

import { strings } from '../strings'

const navLink =
  'flex h-12 shrink-0 items-center gap-3 rounded-xl px-4 font-semibold -outline-offset-2 transition hover:bg-page active:scale-97 aria-[current]:bg-green-soft aria-[current]:text-green-dark'
const badgeStyle =
  'ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-clay-soft px-1.5 text-xs font-bold text-danger tabular-nums'

type Props = { page: 'dashboard' | 'detail' | 'approvals' | 'reports'; pending: number; newReports: number }

export function Sidebar({ page, pending, newReports }: Props) {
  return (
    <aside className="border-b border-line bg-card p-4 lg:sticky lg:top-0 lg:h-svh lg:w-62 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
      <div className="flex items-center gap-3 lg:px-1">
        <span className="grid size-11 place-items-center rounded-xl bg-green-soft text-green-dark">
          <Soup size={24} aria-hidden />
        </span>
        <div>
          <p className="font-title text-lg leading-6 font-bold">{strings.brand}</p>
          <p className="text-muted">{strings.panel}</p>
        </div>
      </div>
      <nav aria-label={strings.menu} className="mt-4 flex gap-1 overflow-x-auto lg:mt-5 lg:flex-col">
        <a href="#/" aria-current={page === 'dashboard' ? 'page' : page === 'detail' || undefined} className={navLink}>
          <House size={18} aria-hidden />
          {strings.nav.dashboard}
        </a>
        <a href="#/persetujuan" aria-current={page === 'approvals' ? 'page' : undefined} className={navLink}>
          <ShieldCheck size={18} aria-hidden />
          {strings.nav.approvals}
          <span className={badgeStyle}>{pending}</span>
        </a>
        <a href="#/laporan" aria-current={page === 'reports' ? 'page' : undefined} className={navLink}>
          <Flag size={18} aria-hidden />
          {strings.nav.reports}
          <span className={badgeStyle}>{newReports}</span>
        </a>
      </nav>
    </aside>
  )
}
