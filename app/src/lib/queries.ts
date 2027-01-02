import { unstable_cache } from 'next/cache'
import { headers } from 'next/headers'
import { cache } from 'react'

import type { Locale } from '@/i18n/config'
import { isKept } from '@/cms/fields'
import type { User } from '@/payload-types'
import { EDIT_HEADER, PREVIEW_HEADER } from '@/cms/protocol'
import { getPayloadClient } from './payload'
import { CONTENT_TAG } from './revalidate'

/** Prava i verzija s kojima se čita: javnost vidi objavljeno, prijavljeni urednik u pregledu i skicu. */
type Access = { overrideAccess: false; draft?: true; user?: User }

/** Korisnik admina koji gleda pregled uživo; za sve ostale posjete null, bez upita u bazu. */
const getPreviewUser = cache(async (): Promise<User | null> => {
  const requestHeaders = await headers()
  if (requestHeaders.get(PREVIEW_HEADER) !== '1') return null
  const payload = await getPayloadClient()
  return (await payload.auth({ headers: requestHeaders })).user as User | null
})

export const isPreview = async (): Promise<boolean> => Boolean(await getPreviewUser())

/** Stranica u ekranu za uređivanje: uz tekstove se crtaju i alati za stavke, slike i skice. */
export const isEditing = async (): Promise<boolean> =>
  (await headers()).get(EDIT_HEADER) === '1' && (await isPreview())

// Svi upiti za javne stranice idu kroz ovaj file. Rezultati se cacheiraju pod jednim tagom, a svaka izmjena u
// adminu ga poništava. Pregled uživo zaobilazi cache. Stranice su dinamičke, pa build ne treba bazu.
const query = <Args extends unknown[], R>(
  name: string,
  fn: (access: Access, ...args: Args) => Promise<R>,
) => {
  const published = unstable_cache(
    (...args: Args) => fn({ overrideAccess: false }, ...args),
    ['payload', name],
    { tags: [CONTENT_TAG] },
  )
  return async (...args: Args): Promise<R> => {
    const user = await getPreviewUser()
    return user ? fn({ overrideAccess: false, draft: true, user }, ...args) : published(...args)
  }
}

export const getHome = query('home', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'home', locale, depth: 1, ...access })
})

export const getSiteSettings = query('site-settings', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', locale, depth: 1, ...access })
})

export const getInterface = query('interface', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'interface', locale, depth: 0, ...access })
})

/** Počeci rečenica i usluge, redom koji je vlasnik složio u adminu. */
export const getServices = query('services', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  const options = { locale, depth: 0, pagination: false, sort: '_order', ...access } as const
  const [subjects, services] = await Promise.all([
    payload.find({ collection: 'subjects', ...options }),
    payload.find({ collection: 'services', ...options }),
  ])
  return { subjects: subjects.docs, services: services.docs.filter(isKept) }
})

/** Slika po broju, za dokumente koji se čitaju bez veza (`depth: 0`). */
export const getPhoto = query('photo', async (access, id: number) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'media',
    where: { id: { equals: id } },
    limit: 1,
    depth: 0,
    ...access,
  })
  return docs[0] ?? null
})

/** Izjave klijenata na početnoj, redom iz admina. */
export const getTestimonials = query('testimonials', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'testimonials',
    locale,
    depth: 0,
    pagination: false,
    sort: '_order',
    ...access,
  })
  return docs.filter(isKept)
})

export const getStories = query('stories', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'stories',
    locale,
    depth: 1,
    pagination: false,
    sort: '_order',
    ...access,
  })
  return docs.filter(isKept)
})

export const getStoriesPage = query('stories-page', async (access, locale: Locale) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'stories-page', locale, depth: 0, ...access })
})

export type ServiceLink = { id: number; slug: Record<Locale, string>; updatedAt: string }

/** Objavljene usluge sa slugom na svim jezicima: poveznice, prebacivač jezika, sitemap. */
export const getServiceLinks = query('service-links', async (access): Promise<ServiceLink[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    locale: 'all',
    depth: 0,
    pagination: false,
    sort: '_order',
    select: { slug: true, updatedAt: true, removed: true },
    ...access,
  })
  return docs.filter(isKept).flatMap(({ id, updatedAt, ...doc }) => {
    const slug = doc.slug as unknown as Partial<Record<Locale, string>> | null
    return slug?.hr ? [{ id, updatedAt, slug: { hr: slug.hr, en: slug.en || slug.hr } }] : []
  })
})

export type PageLink = {
  id: number
  title: Record<Locale, string>
  slug: Record<Locale, string>
  showInNav: boolean
  showInFooter: boolean
  updatedAt: string
}

/** Objavljene stranice sa slugom i naslovom na svim jezicima: izbornik, prebacivač jezika, sitemap. */
export const getPageLinks = query('page-links', async (access): Promise<PageLink[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    locale: 'all',
    depth: 0,
    pagination: false,
    sort: 'createdAt',
    select: { title: true, slug: true, showInNav: true, showInFooter: true, updatedAt: true },
    ...access,
  })
  return docs.flatMap((doc) => {
    // uz locale 'all' lokalizirana polja su objekti po jeziku, što tipovi ne znaju
    const slug = doc.slug as unknown as Partial<Record<Locale, string>> | null
    const title = doc.title as unknown as Partial<Record<Locale, string>> | null
    if (!slug?.hr) return []
    return [
      {
        id: doc.id,
        slug: { hr: slug.hr, en: slug.en || slug.hr },
        title: { hr: title?.hr ?? slug.hr, en: title?.en || title?.hr || slug.hr },
        showInNav: Boolean(doc.showInNav),
        showInFooter: Boolean(doc.showInFooter),
        updatedAt: doc.updatedAt,
      },
    ]
  })
})

const getPageById = query('page', async (access, locale: Locale, id: number) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    locale,
    where: { id: { equals: id } },
    depth: 1,
    limit: 1,
    ...access,
  })
  return docs[0] ?? null
})

/** Traži se među poveznicama, jer neprevedena stranica i na engleskom ima hrvatsku adresu. */
export async function getPage(locale: Locale, slug: string) {
  const link = (await getPageLinks()).find((page) => page.slug[locale] === slug)
  return link ? getPageById(locale, link.id) : null
}
