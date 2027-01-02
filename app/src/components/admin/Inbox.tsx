import Link from 'next/link'
import type { ListViewServerProps } from 'payload'

import { isEmail } from '@/lib/contact-schema'
import { telHref } from '@/lib/phone'
import { InquiryActions } from './InquiryActions'
import { inquiriesHref } from './links'

const PAGE = 50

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
      <div className="gi-inbox gi-panes__main">
        <h1>Još nema upita</h1>
        <p className="gi-panes__hint">Kad netko pošalje obrazac sa stranice, upit će biti ovdje.</p>
      </div>
    )
  }

  const { contact, sentence, place, message, status, createdAt } = inquiry
  const more = limit > PAGE ? `&broj=${limit}` : ''
  return (
    <div className={`gi-inbox gi-panes ${wanted ? 'gi-panes--open' : ''}`}>
      <nav aria-label="Popis upita" className="gi-panes__list">
        {docs.map((doc) => (
          <Link
            key={doc.id}
            href={`${inquiriesHref}?upit=${doc.id}${more}`}
            aria-current={doc.id === inquiry.id ? 'true' : undefined}
          >
            {doc.status === 'new' && <em>Novo</em>}
            <strong>{doc.sentence || doc.message || doc.contact}</strong>
            <span>
              {[doc.place, date.format(new Date(doc.createdAt))].filter(Boolean).join(', ')}
            </span>
          </Link>
        ))}
        {totalDocs > docs.length && (
          <Link href={`${inquiriesHref}?broj=${limit + PAGE}`}>
            <strong>Pokaži starije</strong>
          </Link>
        )}
      </nav>
      <section className="gi-panes__main" aria-labelledby="gi-inquiry">
        <Link href={inquiriesHref} className="gi-action gi-panes__back">
          Natrag
        </Link>
        <h1 id="gi-inquiry">{sentence || 'Upit bez odabrane rečenice'}</h1>
        <p className="gi-panes__hint">Stiglo {date.format(new Date(createdAt))}</p>
        <dl className="gi-facts">
          <dt>Kontakt</dt>
          <dd>{contact}</dd>
          {place && (
            <>
              <dt>Mjesto ili čestica</dt>
              <dd>{place}</dd>
            </>
          )}
          {message && (
            <>
              <dt>Poruka</dt>
              <dd>{message}</dd>
            </>
          )}
        </dl>
        <div className="gi-panes__actions">
          <a
            className="gi-action gi-action--main"
            href={isEmail(contact) ? `mailto:${contact}` : telHref(contact)}
          >
            {isEmail(contact) ? 'Odgovori e-mailom' : 'Nazovi'}
          </a>
          <InquiryActions key={inquiry.id} id={inquiry.id} isNew={status === 'new'} />
        </div>
      </section>
    </div>
  )
}
