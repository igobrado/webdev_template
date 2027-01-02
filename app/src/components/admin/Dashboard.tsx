import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { ServerProps } from 'payload'

import { isOwnerUser } from '@/access'
import { findMissing } from '@/lib/missing'
import {
  companyLinks,
  contentLinks,
  inquiriesHref,
  storiesHref,
  storiesPageHref,
  testimonialsHref,
  writeHref,
} from './links'

type Todo = { href: string; place: string; missing: string[] }

/** Što još nedostaje na stranici, po mjestu gdje se upisuje. */
async function getTodos(payload: ServerProps['payload'], user: ServerProps['user']) {
  const access = { user, overrideAccess: false, draft: true, locale: 'hr', depth: 0 } as const
  const [home, settings, texts, storiesPage, services, testimonials, stories, pages] =
    await Promise.all([
      payload.findGlobal({ slug: 'home', ...access }),
      payload.findGlobal({ slug: 'site-settings', ...access }),
      payload.findGlobal({ slug: 'interface', ...access }),
      payload.findGlobal({ slug: 'stories-page', ...access }),
      payload.find({ collection: 'services', pagination: false, ...access }),
      payload.find({ collection: 'testimonials', pagination: false, ...access }),
      payload.find({ collection: 'stories', pagination: false, ...access }),
      payload.find({ collection: 'pages', pagination: false, ...access }),
    ])
  const missing = (value: unknown) => [...findMissing(value)].map(readable)

  const todos: Todo[] = [
    {
      href: '/admin/globals/site-settings',
      place: 'Podaci o firmi',
      missing: [
        ...(settings.phone ? [] : ['Telefon']),
        ...(settings.business?.areas ? [] : ['Gdje radite']),
        ...missing(settings),
      ],
    },
    {
      href: '/admin/globals/home',
      place: 'Početna stranica',
      missing: [...missing(home), ...(home.person?.photo ? [] : ['Vaša fotografija'])],
    },
    { href: '/admin/globals/interface', place: 'Izbornik i poruke', missing: missing(texts) },
    ...services.docs.map((doc) => ({
      href: `/admin/collections/services/${doc.id}`,
      place: doc.title || 'Rečenica bez odgovora',
      missing: missing(doc),
    })),
    ...testimonials.docs.map((doc) => ({
      href: `${testimonialsHref}/${doc.id}`,
      place: 'Iskustvo klijenta',
      missing: missing(doc),
    })),
    { href: storiesPageHref, place: 'Naslovi na pričama', missing: missing(storiesPage) },
    ...stories.docs.map((doc) => ({
      href: `${storiesHref}/${doc.id}`,
      place: `Priča: ${doc.title || 'bez naslova'}`,
      missing: missing(doc),
    })),
    ...pages.docs.map((doc) => ({
      href: `/admin/collections/pages/${doc.id}`,
      place: doc.title || 'Stranica bez naslova',
      missing: missing(doc),
    })),
  ]
  return todos.filter((todo) => todo.missing.length > 0)
}

/** "BROJ OVLAŠTENJA" → "Broj ovlaštenja"; kratice poput OIB i IBAN ostaju. */
const readable = (name: string): string =>
  /^\p{Lu}{2,4}$/u.test(name) ? name : name.charAt(0) + name.slice(1).toLowerCase()

const date = new Intl.DateTimeFormat('hr-HR', {
  day: 'numeric',
  month: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Zagreb',
})

/** Prva stranica admina: novi upiti, što nedostaje i prečaci do svih tekstova. */
export async function Dashboard({ payload, user }: ServerProps) {
  const owner = isOwnerUser(user)
  const [todos, inquiries] = await Promise.all([
    getTodos(payload, user),
    owner
      ? payload.find({
          collection: 'inquiries',
          where: { status: { equals: 'new' } },
          limit: 4,
          user,
          overrideAccess: false,
        })
      : null,
  ])

  return (
    <Gutter className="gi-dash">
      <header className="gi-dash__head">
        <h1>Što želite promijeniti?</h1>
        <div className="gi-dash__actions">
          <a href="/" target="_blank" rel="noreferrer">
            Otvori stranicu
          </a>
          <Link href={writeHref} className="gi-button">
            Piši po stranici
          </Link>
        </div>
      </header>

      <ul className="gi-cards">
        {[...contentLinks, ...companyLinks].map(({ href, label, hint }) => (
          <li key={href}>
            <Link href={href} className="gi-card">
              <strong>{label}</strong>
              <span>{hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="gi-dash__columns">
        {inquiries && (
          <section className="gi-panel">
            <h2>Novi upiti{inquiries.totalDocs > 0 && ` (${inquiries.totalDocs})`}</h2>
            {inquiries.totalDocs === 0 ? (
              <p>Nema novih upita. Kad netko pošalje obrazac, pojavit će se ovdje.</p>
            ) : (
              <ul className="gi-list">
                {inquiries.docs.map((inquiry) => (
                  <li key={inquiry.id}>
                    <Link href={`${inquiriesHref}/${inquiry.id}`}>
                      <strong>{inquiry.sentence || inquiry.message || inquiry.contact}</strong>
                      <span>
                        {[inquiry.contact, inquiry.place, date.format(new Date(inquiry.createdAt))]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        {todos.length > 0 && (
          <section className="gi-panel">
            <h2>Još treba upisati</h2>
            <ul className="gi-list">
              {todos.map(({ href, place, missing }) => (
                <li key={href}>
                  <Link href={href}>
                    <strong>{place}</strong>
                    <span>{missing.join(', ')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Gutter>
  )
}
