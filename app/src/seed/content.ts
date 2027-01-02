import type { Payload } from 'payload'

import { SITE_NAME } from '@/lib/site'
import { lex } from './lexical'
import {
  home,
  interfaceTexts,
  pages,
  services,
  settings,
  stories,
  storiesPage,
  subjects,
  testimonials,
  type PageText,
} from './texts'

const context = { disableRevalidate: true }
const _status = 'published' as const

/** Prijevod mora gađati iste retke blokova: prenosi `id` iz spremljenog dokumenta po indeksu. */
function withIds<T>(value: T, saved: unknown): T {
  if (Array.isArray(value) && Array.isArray(saved)) {
    return value.map((item, i) => withIds(item, saved[i])) as T
  }
  if (value && saved && typeof value === 'object' && typeof saved === 'object') {
    const from = saved as Record<string, unknown>
    const out = Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, withIds(v, from[key])]),
    )
    return (typeof from.id === 'string' ? { ...out, id: from.id } : out) as T
  }
  return value
}

const pageFields = ({ body, ...rest }: PageText) => ({
  ...rest,
  layout: [{ blockType: 'text' as const, content: lex(body) as never }],
})

/** Predlošci iskustava i priča. Ostaju skice: stvarne izjave i slučajeve upisuje i objavljuje vlasnik. */
export async function seedExamples(payload: Payload): Promise<void> {
  const draft = { draft: true, context } as const
  if ((await payload.count({ collection: 'testimonials' })).totalDocs === 0) {
    for (const { hr, en } of testimonials) {
      const { id } = await payload.create({
        collection: 'testimonials',
        locale: 'hr',
        data: hr,
        ...draft,
      })
      await payload.update({ collection: 'testimonials', id, locale: 'en', data: en, ...draft })
    }
  }
  if ((await payload.count({ collection: 'stories' })).totalDocs === 0) {
    for (const { service, text } of stories) {
      const found = await payload.find({
        collection: 'services',
        locale: 'hr',
        where: { title: { equals: service } },
        limit: 1,
        depth: 0,
      })
      const { id } = await payload.create({
        collection: 'stories',
        locale: 'hr',
        data: { ...text.hr, service: found.docs[0]?.id },
        ...draft,
      })
      await payload.update({ collection: 'stories', id, locale: 'en', data: text.en, ...draft })
    }
  }
  const page = await payload.findGlobal({ slug: 'stories-page', depth: 0 })
  if (page.createdAt) return
  for (const locale of ['hr', 'en'] as const) {
    await payload.updateGlobal({
      slug: 'stories-page',
      locale,
      data: { ...storiesPage[locale], _status },
      context,
    })
  }
}

/**
 * Upisuje početne tekstove u praznu bazu. Čim početna postoji, ne radi ništa: sadržaj je od tada vlasnikov.
 * Početna se zato sprema zadnja, pa se prekinuto punjenje pri sljedećem pokretanju ne preskoči.
 */
export async function seedContent(payload: Payload): Promise<void> {
  const current = await payload.findGlobal({ slug: 'home', locale: 'hr', depth: 0 })
  if (current.createdAt) return

  const { totalDocs } = await payload.count({ collection: 'services' })
  if (totalDocs === 0) {
    const ids: Record<string, number> = {}
    for (const { key, text } of subjects) {
      const doc = await payload.create({
        collection: 'subjects',
        locale: 'hr',
        data: { ...text.hr, _status },
        context,
      })
      await payload.update({
        collection: 'subjects',
        id: doc.id,
        locale: 'en',
        data: { ...text.en, _status },
        context,
      })
      ids[key] = doc.id
    }
    for (const { subject, drawing, pageTitle, text } of services) {
      const doc = await payload.create({
        collection: 'services',
        locale: 'hr',
        data: { ...text.hr, pageTitle: pageTitle.hr, subject: ids[subject], drawing, _status },
        context,
      })
      await payload.update({
        collection: 'services',
        id: doc.id,
        locale: 'en',
        data: { ...text.en, pageTitle: pageTitle.en, _status },
        context,
      })
    }
  }

  await seedExamples(payload)

  for (const { hr, en } of pages) {
    const existing = await payload.count({
      collection: 'pages',
      locale: 'hr',
      where: { slug: { equals: hr.slug } },
    })
    if (existing.totalDocs > 0) continue
    const doc = await payload.create({
      collection: 'pages',
      locale: 'hr',
      data: { ...pageFields(hr), showInFooter: true, _status },
      context,
    })
    await payload.update({
      collection: 'pages',
      id: doc.id,
      locale: 'en',
      data: { ...withIds(pageFields(en), { layout: doc.layout }), _status },
      context,
    })
  }

  for (const locale of ['hr', 'en'] as const) {
    await payload.updateGlobal({
      slug: 'site-settings',
      locale,
      data: { ...settings[locale], siteName: SITE_NAME, _status },
      context,
    })
    await payload.updateGlobal({
      slug: 'interface',
      locale,
      data: { ...interfaceTexts[locale], _status },
      context,
    })
    await payload.updateGlobal({
      slug: 'home',
      locale,
      data: { ...home[locale], _status },
      context,
    })
  }
  payload.logger.info('Upisani početni tekstovi stranice')
}
