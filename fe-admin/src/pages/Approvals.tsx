import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { ReviewCard } from '../components/ReviewCard'
import { field, FoodTile, PageHeader } from '../components/ui'
import {
  pendingSubjects, reviewQueue, shortName, waitingLabel, waitingSince,
  type Decision, type Merchant, type Subject,
} from '../merchants/model'
import { strings } from '../strings'

const text = strings.approvals

function subjectsLabel(subjects: Subject[]) {
  if (subjects.length === 1 && subjects[0] === 'profile') return text.newProfile
  // Profil disebut lebih dulu di daftar, walau diperiksa paling akhir.
  return [...subjects]
    .sort((a, b) => Number(b === 'profile') - Number(a === 'profile'))
    .map((s) => (s === 'profile' ? text.profile : shortName[s]))
    .join(', ')
}

type Props = { merchants: Merchant[]; onDecide: (id: number, decision: Decision) => void }

export function Approvals({ merchants, onDecide }: Props) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number>()
  const [notice, setNotice] = useState('')
  const [now] = useState(() => Date.now())
  const main = useRef<HTMLElement>(null)

  const queue = reviewQueue(merchants)
  const found = queue.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()))
  const current = found.find((m) => m.id === selectedId) ?? found[0]
  const subject = current && pendingSubjects(current)[0]

  // Tombol yang baru ditekan hilang bersama kartunya, jadi fokus dipindah ke kartu berikutnya.
  useEffect(() => {
    if (notice) main.current?.querySelector('h2')?.focus({ preventScroll: true })
  }, [notice])

  const decide = (merchant: Merchant, decision: Decision) => {
    const what = decision.subject === 'profile' ? text.profile : strings.document[decision.subject]
    setSelectedId(merchant.id)
    setNotice(text.done(what, merchant.name, decision.approved))
    onDecide(merchant.id, decision)
  }

  return (
    <main ref={main} className="min-w-0 flex-1 p-4 lg:px-8 lg:py-6">
      <PageHeader
        title={strings.nav.approvals}
        actions={
          <div className="relative">
            <Search size={16} aria-hidden className="pointer-events-none absolute top-3.5 left-4" />
            <input
              type="search"
              aria-label={strings.search}
              placeholder={strings.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${field} w-full pr-4 pl-10 placeholder:text-muted sm:w-64`}
            />
          </div>
        }
      >
        {text.subtitle}
      </PageHeader>

      <p role="status" className="mt-3 min-h-5 font-semibold text-green-dark">
        {notice && <span key={notice} className="block animate-enter">{notice}</span>}
      </p>

      {current && subject ? (
        <div className="mt-2 grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <ul aria-label={text.queue} className="grid max-h-80 animate-enter gap-1 overflow-y-auto rounded-2xl border border-line bg-card p-3 lg:max-h-none">
            {found.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  aria-current={m.id === current.id || undefined}
                  onClick={() => setSelectedId(m.id)}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-page active:scale-97 aria-current:bg-green-soft"
                >
                  <FoodTile food={m.food} className="size-11 rounded-xl" />
                  <span className="mr-auto min-w-0">
                    <span className="block truncate font-bold">{m.name}</span>
                    <span className="block text-muted">{subjectsLabel(pendingSubjects(m))}</span>
                  </span>
                  <span className="shrink-0 text-muted tabular-nums">{waitingLabel(waitingSince(m), now)}</span>
                </button>
              </li>
            ))}
          </ul>
          <ReviewCard
            key={`${current.id}-${subject}`}
            merchant={current}
            subject={subject}
            onDecide={(decision) => decide(current, decision)}
          />
        </div>
      ) : (
        <p className="mt-2 animate-enter rounded-2xl border border-line bg-card p-10 text-center text-muted">
          {queue.length === 0 ? text.empty : text.notFound}
        </p>
      )}
    </main>
  )
}
