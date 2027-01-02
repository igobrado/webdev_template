'use client'

import { useEffect, useState } from 'react'

import { changesTo, nameOf, type Change, type Content } from './content'
import { loadPublished, type PastVersion } from './page-drafts'

/** Objava više dokumenata odjednom vlasniku je jedna objava. */
const ONE_PUBLISH_MS = 2 * 60 * 1000
const SHOWN = 20

const date = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Zagreb',
})

type Point = { at: number; docs: Set<string> }

function pointsOf(versions: PastVersion[]): Point[] {
  const points: Point[] = []
  let earliest = Infinity
  for (const { at, doc } of versions) {
    if (earliest - at > ONE_PUBLISH_MS) points.push({ at, docs: new Set() })
    earliest = at
    points.at(-1)!.docs.add(doc)
  }
  return points
}

type Props = { content: Content; onRestore: (changes: Change[]) => void }

export function HistoryPanel({ content, onRestore }: Props) {
  const [versions, setVersions] = useState<PastVersion[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isOpen = true
    loadPublished()
      .then((list) => isOpen && setVersions(list))
      .catch((reason: Error) => isOpen && setError(reason.message))
    return () => {
      isOpen = false
    }
  }, [])

  if (error) return <p role="alert">{error}</p>
  if (!versions) return <p>Učitavam…</p>

  const restore = (at: number) => {
    const changes = Object.entries(content.draft).flatMap(([doc, draft]): Change[] => {
      // stavka dodana kasnije tada nije postojala
      if ('removed' in draft && Date.parse(draft.createdAt ?? '') > at)
        return draft.removed ? [] : [{ locale: 'hr', doc, path: 'removed', value: true }]
      const then = versions.find((version) => version.doc === doc && version.at <= at)
      return then ? changesTo(content, doc, then.content) : []
    })
    onRestore(changes)
  }

  return (
    <ul className="gi-rows">
      {pointsOf(versions.filter(({ doc }) => content.draft[doc]))
        .slice(0, SHOWN)
        .map(({ at, docs }, i) => {
          const names = [...docs].map((doc) => nameOf(content, doc))
          return (
            <li key={at} className="gi-rows__item">
              <div>
                <strong>{date.format(new Date(at))}</strong>
                <span>
                  {names.slice(0, 3).join(', ')}
                  {names.length > 3 && ` i još ${names.length - 3}`}
                </span>
              </div>
              {i === 0 ? (
                <span>Sada na stranici</span>
              ) : (
                <button
                  type="button"
                  className="gi-action"
                  aria-label={`Vrati verziju ${date.format(new Date(at))}`}
                  onClick={() => restore(at)}
                >
                  Vrati ovu
                </button>
              )}
            </li>
          )
        })}
    </ul>
  )
}
