import { unstable_cache } from 'next/cache'

import type { Locale } from '@/i18n/config'
import { getPayloadClient } from './payload'
import { CONTENT_TAG } from './revalidate'

// Svi upiti za javne stranice idu kroz ovaj file. Rezultati se cacheiraju pod jednim tagom, a svaka izmjena u
// adminu ga poništava. Stranice su dinamičke, pa build ne treba bazu.
const cached = <Args extends unknown[], R>(name: string, fn: (...args: Args) => Promise<R>) =>
  unstable_cache(fn, ['payload', name], { tags: [CONTENT_TAG] })

export const getHome = cached('home', async (locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'home', locale, depth: 1, overrideAccess: false })
})

export const getSiteSettings = cached('site-settings', async (locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', locale, depth: 1, overrideAccess: false })
})

export const getPage = cached('page', async (locale: Locale, slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    locale,
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
    overrideAccess: false,
  })
  return docs[0] ?? null
})

export type PageLink = {
  title: Record<Locale, string>
  slug: Record<Locale, string>
  showInNav: boolean
  updatedAt: string
}

/** Objavljene stranice sa slugom i naslovom na svim jezicima: izbornik, prebacivač jezika, sitemap. */
export const getPageLinks = cached('page-links', async (): Promise<PageLink[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    locale: 'all',
    depth: 0,
    pagination: false,
    sort: 'createdAt',
    select: { title: true, slug: true, showInNav: true, updatedAt: true },
    overrideAccess: false,
  })
  return docs.flatMap((doc) => {
    // uz locale 'all' lokalizirana polja su objekti po jeziku, što tipovi ne znaju
    const slug = doc.slug as unknown as Partial<Record<Locale, string>> | null
    const title = doc.title as unknown as Partial<Record<Locale, string>> | null
    if (!slug?.hr) return []
    return [
      {
        slug: { hr: slug.hr, en: slug.en || slug.hr },
        title: { hr: title?.hr ?? slug.hr, en: title?.en || title?.hr || slug.hr },
        showInNav: Boolean(doc.showInNav),
        updatedAt: doc.updatedAt,
      },
    ]
  })
})
