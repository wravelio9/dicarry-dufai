import { Flag, House, ShieldCheck, Soup } from 'lucide-react'

import { newReports } from '../merchants/sample-data'
import { strings } from '../strings'

const navItem = 'flex h-12 shrink-0 items-center gap-3 rounded-xl px-4 font-semibold -outline-offset-2'

export function Sidebar({ inDetail, pending }: { inDetail: boolean; pending: number }) {
  const soon = [
    { label: strings.nav.approvals, icon: ShieldCheck, badge: pending },
    { label: strings.nav.reports, icon: Flag, badge: newReports },
  ]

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
        <a href="#/" aria-current={inDetail ? 'true' : 'page'} className={`${navItem} bg-green-soft text-green-dark`}>
          <House size={18} aria-hidden />
          {strings.nav.dashboard}
        </a>
        {soon.map(({ label, icon: Icon, badge }) => (
          <button key={label} type="button" disabled title={strings.soon} className={navItem}>
            <Icon size={18} aria-hidden />
            {label}
            <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-clay-soft px-1.5 text-xs font-bold text-danger tabular-nums">
              {badge}
            </span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
