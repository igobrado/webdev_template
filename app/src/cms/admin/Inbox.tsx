import Link from 'next/link'
import type { ListViewServerProps } from 'payload'
import { Fragment } from 'react'

import { cms } from '@/cms.config'
import { telHref } from '@/lib/phone'
import { InquiryActions } from './InquiryActions'
import { inquiriesHref } from '../links'

const PAGE = 50

type Doc = Record<string, unknown>

const date = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Zagreb',
})

/** Upiti kao sandučić: popis lijevo, odabrani upit desno. Zamjenjuje Payloadovu tablicu. */
export async function Inbox({ payload, user, searchParams }: ListViewServerProps) {
  const { inbox } = cms
  if (!inbox) return null
  const limit = Math.max(PAGE, Number(searchParams?.broj) || 0)
  const { docs, totalDocs } = await payload.find({
    collection: 'inquiries',
    sort: '-createdAt',
    limit,
    user,
    overrideAccess: false,
  })
  const wanted = Number(searchParams?.upit)
  const inquiry = docs.find(({ id }) => id === wanted) ?? docs[0]

  if (!inquiry) {
    return (
      <div className="cms-inbox cms-panes__main">
        <h1>Još nema upita</h1>
        <p className="cms-panes__hint">
          Kad netko pošalje obrazac sa stranice, upit će biti ovdje.
        </p>
      </div>
    )
  }

  const valueOf = (doc: object, field: string) => String((doc as Doc)[field] ?? '')
  const titleOf = (doc: object, fields = inbox.title) =>
    fields.map((field) => valueOf(doc, field)).find(Boolean) || inbox.untitled
  const { status, createdAt } = inquiry
  const contact = valueOf(inquiry, inbox.contact)
  const isEmail = contact.includes('@')
  const more = limit > PAGE ? `&broj=${limit}` : ''
  return (
    <div className={`cms-inbox cms-panes ${wanted ? 'cms-panes--open' : ''}`}>
      <nav aria-label="Popis upita" className="cms-panes__list">
        {docs.map((doc) => (
          <Link
            key={doc.id}
            href={`${inquiriesHref}?upit=${doc.id}${more}`}
            aria-current={doc.id === inquiry.id ? 'true' : undefined}
          >
            {doc.status === 'new' && <em>Novo</em>}
            <strong>{titleOf(doc)}</strong>
            <span>
              {[inbox.summary && valueOf(doc, inbox.summary), date.format(new Date(doc.createdAt))]
                .filter(Boolean)
                .join(', ')}
            </span>
          </Link>
        ))}
        {totalDocs > docs.length && (
          <Link href={`${inquiriesHref}?broj=${limit + PAGE}`}>
            <strong>Pokaži starije</strong>
          </Link>
        )}
      </nav>
      <section className="cms-panes__main" aria-labelledby="cms-inquiry">
        <Link href={inquiriesHref} className="cms-action cms-panes__back">
          Natrag
        </Link>
        <h1 id="cms-inquiry">{titleOf(inquiry, inbox.title.slice(0, 1))}</h1>
        <p className="cms-panes__hint">Stiglo {date.format(new Date(createdAt))}</p>
        <dl className="cms-facts">
          {inbox.facts
            .filter(({ field }) => valueOf(inquiry, field))
            .map(({ field, label }) => (
              <Fragment key={field}>
                <dt>{label}</dt>
                <dd>{valueOf(inquiry, field)}</dd>
              </Fragment>
            ))}
        </dl>
        <div className="cms-panes__actions">
          <a
            className="cms-action cms-action--main"
            href={isEmail ? `mailto:${contact}` : telHref(contact)}
          >
            {isEmail ? 'Odgovori e-mailom' : 'Nazovi'}
          </a>
          <InquiryActions key={inquiry.id} id={inquiry.id} isNew={status === 'new'} />
        </div>
      </section>
    </div>
  )
}
