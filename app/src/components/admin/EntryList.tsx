import { Gutter, SetStepNav } from '@payloadcms/ui'
import Link from 'next/link'
import type { ListViewServerProps } from 'payload'
import type { ReactNode } from 'react'

import { isKept } from '@/fields/removed'
import { defaultLocale, isLocale } from '@/i18n/config'
import { HomeTabLink } from './HomeTabLink'
import { storiesHref, storiesPageHref, testimonialsHref } from './links'
import { MoveButtons, type Movable } from './MoveButtons'

// redoslijed kartica u globals/Home.ts
const TESTIMONIALS_TAB = 5

type Entry = {
  id: number
  order?: string | null
  title: string
  note?: string | null
  draft: boolean
}

type Props = {
  collection: 'stories' | 'testimonials'
  href: string
  title: string
  add: string
  empty: string
  entries: Entry[]
  children: ReactNode
}

const listArgs = ({ user, locale }: ListViewServerProps) =>
  ({
    user,
    overrideAccess: false,
    draft: true,
    depth: 0,
    pagination: false,
    sort: '_order',
    locale: isLocale(locale?.code) ? locale.code : defaultLocale,
  }) as const

/** Popis istog izgleda kao Pitanja i odgovori, umjesto Payloadove tablice. */
function EntryList({ collection, href, title, add, empty, entries, children }: Props) {
  const movable = (entry?: Entry): Movable | undefined =>
    entry && { id: entry.id, key: entry.order }

  return (
    <Gutter className="gi-dash">
      <SetStepNav nav={[{ label: title }]} />
      <header className="gi-dash__head">
        <h1>{title}</h1>
        <Link href={`${href}/create`} className="gi-button">
          {add}
        </Link>
      </header>
      <p className="gi-questions__intro">{children}</p>
      <div className="gi-questions">
        <section className="gi-question">
          {entries.length === 0 && <p>{empty}</p>}
          <ul>
            {entries.map((entry, i) => (
              <li key={entry.id} className="gi-question__row">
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

export async function TestimonialList(props: ListViewServerProps) {
  const { docs } = await props.payload.find({ collection: 'testimonials', ...listArgs(props) })
  return (
    <EntryList
      collection="testimonials"
      href={testimonialsHref}
      title="Iskustva klijenata"
      add="Novo iskustvo"
      empty="Još nema nijednog iskustva."
      entries={docs.filter(isKept).map((doc) => ({
        id: doc.id,
        order: doc._order,
        title: doc.author || 'Bez imena',
        note: doc.quote,
        draft: doc._status === 'draft',
      }))}
    >
      Izjave klijenata na početnoj stranici. Dok nijedna nije objavljena, posjetitelj taj dio ne
      vidi. <HomeTabLink tab={TESTIMONIALS_TAB}>Promijenite naslov iznad izjava</HomeTabLink>
    </EntryList>
  )
}

export async function StoryList(props: ListViewServerProps) {
  const { docs } = await props.payload.find({ collection: 'stories', ...listArgs(props) })
  return (
    <EntryList
      collection="stories"
      href={storiesHref}
      title="Priče s terena"
      add="Nova priča"
      empty="Još nema nijedne priče."
      entries={docs.filter(isKept).map((doc) => ({
        id: doc.id,
        order: doc._order,
        title: doc.title || 'Priča bez naslova',
        note: doc.place,
        draft: doc._status === 'draft',
      }))}
    >
      Problemi koje ste riješili. Stranica i poveznica u izborniku pojave se kad objavite prvu
      priču. <Link href={storiesPageHref}>Promijenite naslov i uvod stranice</Link>
    </EntryList>
  )
}
