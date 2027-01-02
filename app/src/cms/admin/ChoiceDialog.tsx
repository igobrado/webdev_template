'use client'

import type { ChoiceConfig } from '../config'
import { Dialog } from './Dialog'

type Props = {
  choice: ChoiceConfig
  /** vrijednost → naziv */
  options: Record<string, string>
  current: unknown
  onPick: (value: string) => void
  onClose: () => void
}

/** Izbor pogledom, za polja iz `choices` u `cms.config.ts`. */
export function ChoiceDialog({ choice, options, current, onPick, onClose }: Props) {
  const { title, note, Preview } = choice
  return (
    <Dialog title={title} note={note} onClose={onClose}>
      <div className="cms-choices">
        {Object.entries(options).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === current}
            onClick={() => onPick(value)}
          >
            <Preview name={value as never} />
            {label}
          </button>
        ))}
      </div>
    </Dialog>
  )
}
