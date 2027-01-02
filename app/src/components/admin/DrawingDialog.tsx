'use client'

import { Drawing } from '@/components/home/Drawing'
import { DRAWINGS, type DrawingKey } from '@/lib/drawings'
import { Dialog } from './Dialog'

type Props = { current: unknown; onPick: (key: DrawingKey) => void; onClose: () => void }

export function DrawingDialog({ current, onPick, onClose }: Props) {
  return (
    <Dialog
      title="Skica uz rečenicu"
      note="Svjetlija ploha je ono na što se posao odnosi."
      onClose={onClose}
    >
      <div className="gi-drawings">
        {(Object.keys(DRAWINGS) as DrawingKey[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === current}
            onClick={() => onPick(key)}
          >
            <Drawing name={key} />
            {DRAWINGS[key]}
          </button>
        ))}
      </div>
    </Dialog>
  )
}
