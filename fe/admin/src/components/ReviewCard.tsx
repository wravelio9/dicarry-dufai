import { ShieldCheck } from 'lucide-react'
import { useRef, useState } from 'react'

import { categories, longDate, registeredAt, type Decision, type Merchant, type Subject } from '../merchants/model'
import { strings } from '../strings'
import { button, dangerButton, FoodTile, Modal, solidButton, StatusPill } from './ui'

const text = strings.approvals
const input =
  'mt-1 block w-full resize-none rounded-xl border border-line bg-card p-3 font-normal transition-colors hover:border-chip'

function DocumentSheet({ large }: { large?: boolean }) {
  return (
    <div aria-hidden className={`mx-auto rounded-xl bg-card p-5 ${large ? 'h-96 w-72' : 'h-52 w-40'}`}>
      <ShieldCheck size={large ? 40 : 28} className="text-chip" />
      {['w-full', 'w-4/5', 'w-11/12', 'w-2/3', 'w-5/6'].map((width) => (
        <div key={width} className={`mt-3 h-1.5 rounded-full bg-clay-soft ${width}`} />
      ))}
    </div>
  )
}

function Fields({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 border-b border-line pb-4">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted">{label}</dt>
          <dd className="font-bold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

type Props = { merchant: Merchant; subject: Subject; onDecide: (decision: Decision) => void }

/** Beri `key` per mitra dan per hal yang diperiksa, supaya centang dan alasan mulai kosong lagi. */
export function ReviewCard({ merchant, subject, onDecide }: Props) {
  const kind = subject === 'profile' ? 'profile' : 'document'
  const document = merchant.documents.find((d) => d.type === subject)
  const checks = text.checks[kind].slice(0, document && !document.validUntil ? 2 : 3)
  const reasons = text.rejectReasons[kind]

  const [checked, setChecked] = useState<string[]>([])
  const [reason, setReason] = useState('')
  const [rejectReason, setRejectReason] = useState(reasons[0])
  const [detail, setDetail] = useState('')
  const rejectDialog = useRef<HTMLDialogElement>(null)
  const zoomDialog = useRef<HTMLDialogElement>(null)

  const ready = checked.length === checks.length && reason.trim() !== ''
  const documentName = subject === 'profile' ? '' : strings.document[subject]
  const photo = text.photo(subject === 'nib' || subject === 'pirt' ? documentName : documentName.toLowerCase())

  return (
    <section className="animate-enter rounded-2xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-center gap-4">
        <FoodTile food={merchant.food} className="size-14 rounded-2xl" />
        <div className="mr-auto min-w-0">
          <h2 tabIndex={-1} className="font-title text-xl font-bold outline-none">{merchant.name}</h2>
          <p className="text-muted">
            {merchant.kind}, {categories[merchant.food].toLowerCase()}, {text.registered(longDate(registeredAt(merchant)))}
          </p>
        </div>
        <StatusPill status="pending" />
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {document && (
            <div className="rounded-2xl bg-cream p-5 text-center">
              <DocumentSheet />
              <p className="mt-3 font-bold">{photo}</p>
              <button
                type="button"
                onClick={() => zoomDialog.current?.showModal()}
                className="mt-1 rounded-lg px-3 py-2 font-bold text-green-dark transition hover:bg-green-soft active:scale-97"
              >
                {text.zoom}
              </button>
            </div>
        )}
        <div className={document ? '' : 'xl:col-span-2'}>
          <Fields
            items={
              document
                ? [
                    [text.fields.type, documentName],
                    [text.fields.number, document.number ?? '-'],
                    [text.fields.holder, document.holder ?? '-'],
                    [text.fields.validUntil, document.validUntil ? longDate(document.validUntil) : text.noExpiry],
                  ]
                : [
                    [strings.profile.kind, merchant.kind],
                    [strings.profile.category, categories[merchant.food]],
                    [strings.profile.area, merchant.area],
                    [strings.documents, merchant.documents.map((d) => strings.document[d.type]).join(', ') || strings.noDocuments],
                  ]
            }
          />
          <fieldset className="mt-4">
            <legend className="mb-1 font-bold">{text.checked}</legend>
            {checks.map((check) => (
              <label key={check} className="-mx-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 transition-colors hover:bg-page">
                <input
                  type="checkbox"
                  className="size-5 accent-green-dark"
                  checked={checked.includes(check)}
                  onChange={(e) => setChecked(e.target.checked ? [...checked, check] : checked.filter((c) => c !== check))}
                />
                {check}
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <label className="mt-5 block font-semibold">
        {text.reason}
        <textarea rows={2} maxLength={300} value={reason} placeholder={text.reasonHint[kind]} onChange={(e) => setReason(e.target.value)} className={input} />
      </label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" className={`${button} h-12`} onClick={() => rejectDialog.current?.showModal()}>{text.reject}</button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => onDecide({ subject, approved: true, reason })}
          className={`${solidButton} bg-green-dark`}
        >
          {text.approve[subject]}
        </button>
      </div>
      <p className={`mt-2 text-muted transition-opacity ${ready ? 'opacity-0' : ''}`}>{text.needed}</p>

      <Modal
        ref={rejectDialog}
        title={text.rejectTitle[subject]}
        onClose={() => {
          setRejectReason(reasons[0])
          setDetail('')
        }}
      >
        <form method="dialog" onSubmit={() => onDecide({ subject, approved: false, reason: rejectReason, detail })}>
          <p className="mt-1 text-muted">{text.rejectHint}</p>
          <fieldset className="mt-4 grid gap-2">
            <legend className="sr-only">{text.rejectReason}</legend>
            {reasons.map((option) => (
              <label
                key={option}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-4 transition-colors hover:border-chip has-checked:border-green-dark"
              >
                <input type="radio" name="reason" className="size-5 accent-green-dark" checked={rejectReason === option} onChange={() => setRejectReason(option)} />
                {option}
              </label>
            ))}
          </fieldset>
          <textarea
            rows={2}
            maxLength={300}
            value={detail}
            aria-label={text.rejectDetail}
            placeholder={text.rejectDetail}
            onChange={(e) => setDetail(e.target.value)}
            className={`${input} mt-3`}
          />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" className={`${button} h-12`} onClick={() => rejectDialog.current?.close()}>{strings.cancel}</button>
            <button type="submit" className={dangerButton}>{text.rejectSubmit[kind]}</button>
          </div>
        </form>
      </Modal>

      {document && (
        <Modal ref={zoomDialog} title={photo}>
          <div className="mt-4 rounded-2xl bg-cream p-5">
            <DocumentSheet large />
          </div>
          <p className="mt-3 text-center text-muted">{text.samplePhoto}</p>
        </Modal>
      )}
    </section>
  )
}
