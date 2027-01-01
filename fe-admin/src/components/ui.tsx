import { CakeSlice, CookingPot, CupSoda, Drumstick, ListFilter, Pizza, Soup, User, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import type { Food, Status } from '../merchants/model'
import { ADMIN } from '../merchants/sample-data'
import { strings } from '../strings'

export const field = 'h-11 rounded-full border border-line bg-card transition-colors hover:border-chip'
export const button =
  'h-11 rounded-xl bg-cream px-5 font-bold text-green-dark transition enabled:hover:bg-green-soft enabled:active:scale-97 disabled:opacity-50'
export const dangerButton =
  'h-12 rounded-xl bg-danger px-5 font-bold text-white transition enabled:hover:brightness-90 enabled:active:scale-97 disabled:opacity-50'

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="flex animate-enter items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 tabIndex={-1} className="font-title text-2xl font-bold outline-none">{title}</h1>
        <p className="text-muted">{children}</p>
      </div>
      <p className="flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 font-bold">
        <User size={16} aria-hidden /> {ADMIN}
      </p>
    </header>
  )
}

type SelectProps = { label: string; value: string; onChange: (value: string) => void; className: string; children: ReactNode }

export function Select({ label, value, onChange, className, children }: SelectProps) {
  return (
    <div className="relative grow sm:grow-0">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`w-full appearance-none pr-10 pl-4 ${className}`}>
        {children}
      </select>
      <ListFilter size={16} aria-hidden className="pointer-events-none absolute top-3.5 right-4" />
    </div>
  )
}

const statusTone: Record<Status, string> = {
  pending: 'bg-cream',
  approved: 'bg-green-soft text-green-dark',
  rejected: 'bg-clay-soft text-danger',
  suspended: 'bg-clay-soft text-danger',
}

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-lg px-2.5 py-1 font-semibold transition-colors ${statusTone[status]}`}>
      {strings.status[status]}
    </span>
  )
}

const foodIcon: Record<Food, LucideIcon> = {
  chicken: Drumstick, soup: Soup, cake: CakeSlice, martabak: Pizza, drink: CupSoda, home: CookingPot,
}

export function FoodTile({ food, className }: { food: Food; className: string }) {
  const Icon = foodIcon[food]
  return (
    <span className={`grid shrink-0 place-items-center bg-green-soft text-green-dark ${className}`}>
      <Icon className="size-1/2" aria-hidden />
    </span>
  )
}
