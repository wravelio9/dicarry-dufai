import { useRef, useState } from 'react'

import { waitingLabel, type Merchant } from '../merchants/model'
import { reportActions, type Report, type ReportAction } from '../reports/model'
import { strings } from '../strings'
import { ReasonDialog } from './ReasonDialog'
import { button, dangerButton, FoodTile, solidButton } from './ui'

const text = strings.reports

type Props = { report: Report; merchant: Merchant; now: number; onHandle: (action: ReportAction, reason: string) => void }

export function ReportCard({ report, merchant, now, onHandle }: Props) {
  const [secondary, primary] = reportActions(report, merchant)
  const [action, setAction] = useState(primary)
  const dialog = useRef<HTMLDialogElement>(null)

  const ask = (next: ReportAction) => {
    setAction(next)
    dialog.current?.showModal()
  }

  return (
    <article aria-label={merchant.name} className="flex h-full flex-col rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center gap-3">
        <FoodTile food={merchant.food} className="size-12 rounded-xl" />
        <div className="mr-auto min-w-0">
          <h2 className="font-bold">{merchant.name}</h2>
          <p className="text-muted">{text.reported(report.reporters, waitingLabel(report.at, now))}</p>
        </div>
        <span className="rounded-lg bg-cream px-2.5 py-1 font-semibold">{text.status[report.status]}</span>
      </div>
      <p className="mt-4 rounded-xl bg-cream px-4 py-3">{report.message}</p>
      <p className="mt-3 mb-3 text-muted">{text.kindLabel}: {text.kind[report.kind]}</p>
      <div className="mt-auto grid gap-3 sm:grid-cols-2">
        {secondary ? (
          <button type="button" className={`${button} h-12`} onClick={() => ask(secondary)}>{text.action[secondary].submit}</button>
        ) : (
          <a href={`#/mitra/${merchant.id}`} className="grid h-12 place-items-center rounded-xl bg-cream px-5 font-bold text-green-dark transition hover:bg-green-soft active:scale-97">
            {text.checkDocuments}
          </a>
        )}
        <button type="button" className={primary === 'suspend' ? dangerButton : `${solidButton} bg-green`} onClick={() => ask(primary)}>
          {text.action[primary].submit}
        </button>
      </div>
      <ReasonDialog
        ref={dialog}
        {...text.action[action]}
        title={text.action[action].title(merchant.name)}
        danger={action === 'suspend'}
        onSubmit={(reason) => onHandle(action, reason)}
      />
    </article>
  )
}
