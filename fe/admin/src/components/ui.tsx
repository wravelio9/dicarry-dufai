import { CakeSlice, CookingPot, CupSoda, Drumstick, ListFilter, Pizza, Soup, User, X, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode, type RefObject } from 'react'

import type { Food, Status } from '../merchants/model'
import { ADMIN } from '../merchants/sample-data'
import { strings } from '../strings'

export const field = 'h-11 rounded-full border border-line bg-card transition-colors hover:border-chip'
export const button =
  'h-11 rounded-xl bg-cream px-5 font-bold text-green-dark transition enabled:hover:bg-green-soft enabled:active:scale-97 disabled:opacity-50'
/** Tambahkan warna latarnya sendiri. */
export const solidButton =
  'h-12 rounded-xl px-5 font-bold text-white transition enabled:hover:brightness-90 enabled:active:scale-97 disabled:opacity-50'
export const dangerButton = `${solidButton} bg-danger`

export function PageHeader({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <header className="flex animate-enter flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 tabIndex={-1} className="font-title text-2xl font-bold outline-none">{title}</h1>
        <p className="text-muted">{children}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {actions}
        <p className="flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 font-bold">
          <User size={16} aria-hidden /> {ADMIN}
        </p>
      </div>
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

type ModalProps = { ref: RefObject<HTMLDialogElement | null>; title: string; onClose?: () => void; children: ReactNode }

/** Dialog bawaan browser: Esc, fokus, dan latar belakang sudah ditangani. */
export function Modal({ ref, title, onClose, children }: ModalProps) {
  const titleId = useId()
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100%-2rem))] translate-y-3 rounded-2xl bg-card p-6 text-ink opacity-0 transition-all transition-discrete duration-250 backdrop:bg-ink/40 open:translate-y-0 open:opacity-100 starting:open:translate-y-3 starting:open:opacity-0"
    >
      <h2 id={titleId} className="pr-10 font-title text-xl font-bold">{title}</h2>
      {children}
      {/* Paling akhir di DOM, supaya fokus awal jatuh ke isian, bukan ke tombol tutup. */}
      <button
        type="button"
        aria-label={strings.close}
        onClick={() => ref.current?.close()}
        className="absolute top-4 right-4 grid size-10 place-items-center rounded-full transition hover:bg-cream active:scale-97"
      >
        <X size={20} aria-hidden />
      </button>
    </dialog>
  )
}
