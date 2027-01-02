'use client'

import { useState } from 'react'

import { Dialog } from './Dialog'
import type { Change, Content, Difference } from './content'
import { plural } from './plural'

const date = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Zagreb',
})

type Props = {
  content: Content
  changes: Difference[]
  /** dokumenti mijenjani u ovom pregledniku */
  mine: Set<string>
  blankCount: number
  onRevert: (changes: Change[]) => void
  /** vraća poruke o onome što nije uspjelo */
  onPublish: (docs: string[]) => Promise<string[]>
  onClose: () => void
}

/**
 * Popis svega što bi objava promijenila. Objavljuje se dokument po dokument, pa je i izbor takav. Izmjene koje nisu
 * nastale u ovom pregledniku traže izričit izbor, da na stranicu ne ode nešto tuđe ili zaboravljeno.
 */
export function PublishDialog(props: Props) {
  const { content, changes, mine, blankCount, onRevert, onPublish, onClose } = props
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<string[]>([])
  const [isBusy, setIsBusy] = useState(false)

  const docs = [...new Set(changes.map(({ doc }) => doc))]
  const isPicked = (doc: string) => picked[doc] ?? mine.has(doc)
  const chosen = docs.filter(isPicked)
  const count = changes.filter(({ doc }) => isPicked(doc)).length

  const publish = async () => {
    setIsBusy(true)
    setErrors([])
    const failed = await onPublish(chosen)
    setIsBusy(false)
    if (failed.length > 0) setErrors(failed)
    else onClose()
  }

  const list = (title: string | null, own: string[]) =>
    own.length > 0 && (
      <section>
        {title && <h3>{title}</h3>}
        <ul className="cms-changes">
          {own.map((doc) => {
            const { updatedAt } = content.draft[doc]
            const items = changes.filter((change) => change.doc === doc)
            return (
              <li key={doc}>
                {items.map(({ label, detail, undo }, i) => (
                  <div key={`${label}-${i}`} className="cms-changes__item">
                    {i === 0 ? (
                      <input
                        type="checkbox"
                        id={`objavi-${doc}`}
                        checked={isPicked(doc)}
                        aria-label={`Objavi: ${label}`}
                        onChange={({ target }) => setPicked({ ...picked, [doc]: target.checked })}
                      />
                    ) : (
                      <span />
                    )}
                    <label htmlFor={`objavi-${doc}`}>
                      <strong>{label}</strong>
                      <span>{detail}</span>
                      {i === 0 && !mine.has(doc) && updatedAt && (
                        <small>Mijenjano {date.format(new Date(updatedAt))}</small>
                      )}
                    </label>
                    {undo.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Poništi: ${label}`}
                        disabled={isBusy}
                        onClick={() => onRevert(undo)}
                      >
                        Poništi
                      </button>
                    )}
                  </div>
                ))}
              </li>
            )
          })}
        </ul>
      </section>
    )

  return (
    <Dialog
      title={changes.length > 0 ? 'Što objavljujete?' : 'Sve je objavljeno'}
      note={changes.length > 0 ? 'Posjetitelji će promjene vidjeti odmah.' : undefined}
      closeLabel={changes.length > 0 ? 'Još ne' : 'Zatvori'}
      onClose={onClose}
      actions={
        changes.length > 0 && (
          <button
            type="button"
            className="cms-action cms-action--main"
            disabled={isBusy || chosen.length === 0}
            onClick={() => void publish()}
          >
            {isBusy
              ? 'Objavljujem…'
              : count > 0
                ? `Objavi ${count} ${plural(count, 'promjenu', 'promjene', 'promjena')}`
                : 'Odaberite što objaviti'}
          </button>
        )
      }
    >
      {list(
        null,
        docs.filter((doc) => mine.has(doc)),
      )}
      {list(
        'Ranije skice, objavite ih samo ako ste sigurni',
        docs.filter((doc) => !mine.has(doc)),
      )}
      {changes.length > 0 && blankCount > 0 && (
        <p className="cms-dialog__hint">
          Na stranici je još {blankCount}{' '}
          {plural(blankCount, 'prazno mjesto', 'prazna mjesta', 'praznih mjesta')}. Možete objaviti
          i dopuniti poslije.
        </p>
      )}
      {errors.length > 0 && (
        <div role="alert" className="cms-dialog__error">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
    </Dialog>
  )
}
