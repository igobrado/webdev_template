import { Gutter, SetStepNav } from '@payloadcms/ui'
import Link from 'next/link'
import type { ListViewServerProps } from 'payload'
import type { ReactNode } from 'react'

import { defaultLocale, isLocale } from '@/i18n/config'
import { MoveButtons, type Movable } from './MoveButtons'

type Entry = {
  id: number
  order?: string | null
  title: string
  note?: string | null
  draft: boolean
}

type Props = {
  collection: string
  href: string
  title: string
  add: string
  empty: string
  entries: Entry[]
  children: ReactNode
}

/** Zajednički upit za popise: skice, redom sa stranice, na odabranom jeziku. */
export const listArgs = ({ user, locale }: ListViewServerProps) =>
  ({
    user,
    overrideAccess: false,
    draft: true,
    depth: 0,
    pagination: false,
    sort: '_order',
    locale: isLocale(locale?.code) ? locale.code : defaultLocale,
  }) as const

/** Popis sa strelicama za redoslijed, umjesto Payloadove tablice. */
export function EntryList({ collection, href, title, add, empty, entries, children }: Props) {
  const movable = (entry?: Entry): Movable | undefined =>
    entry && { id: entry.id, key: entry.order }

  return (
    <Gutter className="cms-dash">
      <SetStepNav nav={[{ label: title }]} />
      <header className="cms-dash__head">
        <h1>{title}</h1>
        <Link href={`${href}/create`} className="cms-button">
          {add}
        </Link>
      </header>
      <p className="cms-groups__intro">{children}</p>
      <div className="cms-groups">
        <section className="cms-group">
          {entries.length === 0 && <p>{empty}</p>}
          <ul>
            {entries.map((entry, i) => (
              <li key={entry.id} className="cms-group__row">
                <Link href={`${href}/${entry.id}`}>
                  <strong>{entry.title}</strong>
                  <span>
                    {entry.note}
                    {entry.draft && <em>Neobjavljeno</em>}
                  </span>
                </Link>
                <MoveButtons
                  collection={collection}
                  name={entry.title}
                  item={{ id: entry.id, key: entry.order }}
                  previous={movable(entries[i - 1])}
                  next={movable(entries[i + 1])}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Gutter>
  )
}
