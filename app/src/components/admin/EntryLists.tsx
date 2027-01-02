import Link from 'next/link'
import type { ListViewServerProps } from 'payload'

import { EntryList, listArgs } from '@/cms/admin/EntryList'
import { isKept } from '@/cms/fields'
import { HomeTabLink } from './HomeTabLink'
import { storiesHref, storiesPageHref, testimonialsHref } from './links'

// redoslijed kartica u globals/Home.ts
const TESTIMONIALS_TAB = 5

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
