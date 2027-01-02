'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

type Props = {
  title: string
  note?: string
  onClose: () => void
  children: ReactNode
  /** gumbi na dnu; zatvaranje je uvijek prvi */
  actions?: ReactNode
  closeLabel?: string
}

export function Dialog({ title, note, onClose, children, actions, closeLabel = 'Zatvori' }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    dialog.current?.showModal()
    // u izboru slike ili skice kreće se od trenutačne
    dialog.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
  }, [])
  return (
    <dialog ref={dialog} className="cms-dialog" aria-labelledby={id} onClose={onClose}>
      <h2 id={id}>{title}</h2>
      {note && <p className="cms-dialog__note">{note}</p>}
      {children}
      <div className="cms-dialog__actions">
        <button type="button" className="cms-action" onClick={() => dialog.current?.close()}>
          {closeLabel}
        </button>
        {actions}
      </div>
    </dialog>
  )
}
