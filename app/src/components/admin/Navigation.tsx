import type { ServerProps } from 'payload'

import { isOwnerUser } from '@/access'
import { companyLinks, contentLinks, inquiriesHref, usersHref, writeHref } from './links'
import { NavLink } from './NavLink'

/** Izbornik admina: umjesto Payloadovog popisa kolekcija i globala, dijelovi stranice nazvani po namjeni. */
export async function Navigation({ payload, user }: ServerProps) {
  const owner = isOwnerUser(user)
  const newInquiries = owner
    ? (await payload.count({ collection: 'inquiries', where: { status: { equals: 'new' } } }))
        .totalDocs
    : 0

  return (
    <div className="gi-nav">
      <NavLink href="/admin" label="Pregled" />
      {owner && <NavLink href={inquiriesHref} label="Upiti" count={newInquiries} />}
      <p className="gi-nav__title">Stranica</p>
      <NavLink href={writeHref} label="Piši po stranici" />
      {contentLinks.map(({ href, label }) => (
        <NavLink key={href} href={href} label={label} />
      ))}
      <p className="gi-nav__title">Firma</p>
      {companyLinks.map(({ href, label }) => (
        <NavLink key={href} href={href} label={label} />
      ))}
      <NavLink href={usersHref} label={owner ? 'Korisnici' : 'Moj račun'} />
    </div>
  )
}
