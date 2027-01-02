'use client'

import { toast } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'

import { findWaiting, publish, saveChanges, type Change, type Waiting } from './page-drafts'

const date = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Zagreb',
})

export type PublishProps = {
  /** izmjene bez skice; objavljene se uklanjaju */
  held: Map<string, Change>
  touched: Set<string>
  onClose: () => void
  onPublished: () => void
}

const SUBJECTS = 'subjects'

/** Popis svega što čeka objavu. Ranije skice su isključene, da na stranicu ne ode nešto zaboravljeno. */
export function PublishDialog({ held, touched, onClose, onPublished }: PublishProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [waiting, setWaiting] = useState<Waiting[] | null>(null)
  const [chosen, setChosen] = useState(new Set<string>())
  const [errors, setErrors] = useState<string[]>([])
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
    let isOpen = true
    findWaiting(touched)
      .then((drafts) => {
        if (!isOpen) return
        const words = [...held.values()].map(({ value }) => value).join(', ')
        const list = held.size
          ? [
              { doc: SUBJECTS, label: `Što posjetitelj ima: ${words}`, isMine: true, isNew: false },
              ...drafts,
            ]
          : drafts
        setWaiting(list)
        setChosen(new Set(list.filter((w) => w.isMine).map((w) => w.doc)))
      })
      .catch((reason: Error) => isOpen && setErrors([reason.message]))
    return () => {
      isOpen = false
    }
  }, [held, touched])

  const publishChosen = async () => {
    setIsBusy(true)
    const failed: string[] = []
    const done = new Set<string>()
    for (const { doc, label } of waiting ?? []) {
      if (!chosen.has(doc)) continue
      try {
        if (doc === SUBJECTS) {
          for (const [key, change] of held) {
            await saveChanges([change])
            held.delete(key)
          }
        } else {
          await publish(doc)
          touched.delete(doc)
        }
        done.add(doc)
      } catch (reason) {
        failed.push(`${label}. ${(reason as Error).message}`)
      }
    }
    setIsBusy(false)
    if (done.size > 0) onPublished()
    if (failed.length === 0) {
      toast.success('Objavljeno. Izmjene su na stranici.')
      onClose()
      return
    }
    setErrors(failed)
    setWaiting((list) => list?.filter((w) => !done.has(w.doc)) ?? null)
  }

  return (
    <dialog ref={dialog} className="gi-publish" aria-labelledby="gi-publish" onClose={onClose}>
      <h2 id="gi-publish">Što objavljujete?</h2>
      {waiting?.length === 0 && <p>Sve je već objavljeno.</p>}
      {!waiting && errors.length === 0 && <p>Učitavam…</p>}
      <ul>
        {waiting?.map(({ doc, label, isMine, isNew, updatedAt }) => (
          <li key={doc}>
            <label>
              <input
                type="checkbox"
                checked={chosen.has(doc)}
                onChange={({ target }) => {
                  const next = new Set(chosen)
                  if (target.checked) next.add(doc)
                  else next.delete(doc)
                  setChosen(next)
                }}
              />
              <span>
                <strong>{label}</strong>
                <small>
                  {isMine ? 'Promijenjeno sada' : 'Ranija skica'}
                  {!isMine && updatedAt && `, ${date.format(new Date(updatedAt))}`}
                  {isNew && '. Posjetitelji ovo još ne vide.'}
                </small>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {errors.length > 0 && (
        <div role="alert" className="gi-publish__errors">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      <div className="gi-publish__actions">
        <button type="button" className="gi-write__button" onClick={() => dialog.current?.close()}>
          Odustani
        </button>
        <button
          type="button"
          className="gi-write__button gi-write__button--main"
          disabled={isBusy || chosen.size === 0}
          onClick={publishChosen}
        >
          {isBusy ? 'Objavljujem…' : 'Objavi odabrano'}
        </button>
      </div>
    </dialog>
  )
}
