'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export type Movable = { id: number; key?: string | null }

type Props = {
  collection: 'services' | 'subjects' | 'testimonials' | 'stories'
  /** što se pomiče, za čitače ekrana */
  name: string
  item: Movable
  previous?: Movable
  next?: Movable
}

/** Strelice za redoslijed; koriste isti Payloadov endpoint kao povlačenje redaka. */
export function MoveButtons({ collection, name, item, previous, next }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const move = (target: Movable, newKeyWillBe: 'greater' | 'less') =>
    startTransition(async () => {
      const response = await fetch('/api/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collectionSlug: collection,
          docsToMove: [item.id],
          newKeyWillBe,
          orderableFieldName: '_order',
          target,
        }),
      })
      if (!response.ok) toast.error('Redoslijed nije spremljen. Pokušajte ponovno.')
      router.refresh()
    })

  return (
    <span className="gi-move">
      <button
        type="button"
        aria-label={`Pomakni gore: ${name}`}
        disabled={!previous || pending}
        onClick={() => previous && move(previous, 'less')}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`Pomakni dolje: ${name}`}
        disabled={!next || pending}
        onClick={() => next && move(next, 'greater')}
      >
        ↓
      </button>
    </span>
  )
}
