import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { locales, type Locale } from '@/i18n/config'
import { href, type RouteKey } from '@/i18n/routes'
import { EDIT_PARAM } from '@/lib/edit'
import { PREVIEW_PARAM } from '@/lib/preview'
import { storiesPageHref, servicesHref, writeHref } from './links'
import { PageEditor, type EditorPage } from './PageEditor'

const sources = (key: RouteKey, slug?: Record<Locale, string>) =>
  Object.fromEntries(
    locales.map((locale) => [
      locale,
      `${href(locale, key, { slug: slug?.[locale] })}?${PREVIEW_PARAM}=1&${EDIT_PARAM}=1`,
    ]),
  ) as Record<Locale, string>

/** Ekran „Piši po stranici”. Vlastite ekrane Payload ne štiti sam, pa se prijava provjerava ovdje. */
export async function PageEditView({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req } = initPageResult
  if (!req.user) redirect(`/admin/login?redirect=${encodeURIComponent(writeHref)}`)

  const { docs } = await req.payload.find({
    collection: 'services',
    draft: true,
    locale: 'all',
    depth: 0,
    pagination: false,
    sort: '_order',
    select: { title: true, slug: true },
    user: req.user,
    overrideAccess: false,
  })
  const pages: EditorPage[] = [
    { key: 'home', label: 'Početna stranica', src: sources('home'), form: '/admin/globals/home' },
    { key: 'stories', label: 'Priče s terena', src: sources('stories'), form: storiesPageHref },
    ...docs.flatMap(({ id, ...doc }) => {
      // uz locale 'all' lokalizirana polja su objekti po jeziku, što tipovi ne znaju
      const slug = doc.slug as unknown as Partial<Record<Locale, string>> | null
      const title = doc.title as unknown as Partial<Record<Locale, string>> | null
      // stranica usluge nastaje prvom objavom
      if (!slug?.hr) return []
      return [
        {
          key: `services-${id}`,
          label: `Usluga: ${title?.hr ?? slug.hr}`,
          src: sources('service', { hr: slug.hr, en: slug.en || slug.hr }),
          form: `${servicesHref}/${id}`,
        },
      ]
    }),
  ]
  const wanted = searchParams?.stranica
  return <PageEditor pages={pages} initial={typeof wanted === 'string' ? wanted : 'home'} />
}
