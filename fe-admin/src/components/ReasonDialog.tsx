import { useState, type RefObject } from 'react'

import { strings } from '../strings'
import { button, dangerButton, Modal, solidButton } from './ui'

type Props = {
  ref: RefObject<HTMLDialogElement | null>
  title: string
  hint: string
  label?: string
  submit: string
  danger?: boolean
  onSubmit: (reason: string) => void
}

/** Setiap tindakan admin wajib memiliki alasan (A-03). */
export function ReasonDialog({ ref, title, hint, label = strings.reason, submit, danger, onSubmit }: Props) {
  const [reason, setReason] = useState('')
  return (
    <Modal ref={ref} title={title} onClose={() => setReason('')}>
      <form method="dialog" onSubmit={() => onSubmit(reason)}>
        <p className="mt-1 text-muted">{hint}</p>
        <label className="mt-4 block font-semibold">
          {label}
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
          <button type="button" className={`${button} h-12`} onClick={() => ref.current?.close()}>{strings.cancel}</button>
          <button type="submit" className={danger ? dangerButton : `${solidButton} bg-green`} disabled={!reason.trim()}>{submit}</button>
        </div>
      </form>
    </Modal>
  )
}
