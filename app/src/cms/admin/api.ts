import { defaultLocale } from '@/i18n/config'
import { COLLECTIONS, GLOBALS, type Change, type Content, type Doc } from './content'
import type { Schema } from '../schema'

// REST pozivi ekrana za uređivanje. Sve se sprema kao skica; javno postaje tek kroz `publish`.

type ApiErrors = {
  errors?: { message?: string; data?: { errors?: { label?: string; message?: string }[] } }[]
}
type Options = { method?: 'POST' | 'PATCH' | 'DELETE'; body?: object }

export async function api<T>(
  path: string,
  query: Record<string, string>,
  { method, body }: Options = {},
): Promise<T> {
  // bez `fallback-locale=none` prazan bi se engleski popunio hrvatskim i tako spremio
  const params = new URLSearchParams({ depth: '0', 'fallback-locale': 'none', ...query })
  const json = body && !(body instanceof FormData) ? JSON.stringify(body) : undefined
  const response = await fetch(`/api/${path}?${params}`, {
    credentials: 'include',
    method,
    ...(json && { headers: { 'Content-Type': 'application/json' } }),
    body: json ?? (body as FormData | undefined),
    // zadnja izmjena stigne i ako se stranica upravo zatvara; preglednik to dopušta do 64 kB
    keepalive: Boolean(json && json.length < 60_000),
  })
  if (response.ok) return response.json()
  if (response.status === 401 || response.status === 403) {
    throw new Error('Prijava je istekla. Prijavite se u drugoj kartici pa pokušajte ponovno.')
  }
  const { errors = [] } = (await response.json().catch(() => ({}))) as ApiErrors
  const details = errors.flatMap(
    (e) => e.data?.errors?.map(({ label, message }) => `${label}: ${message}`) ?? e.message ?? [],
  )
  throw new Error(details.join(' ') || 'Poslužitelj je odbio izmjenu.')
}

const urlOf = (doc: string): string => (doc.includes('/') ? doc : `globals/${doc}`)
const methodOf = (doc: string) => (doc.includes('/') ? 'PATCH' : 'POST')

/** Sve što se na stranici može mijenjati, objavljeno i skica, na svim jezicima. */
export async function loadContent(schema: Schema): Promise<Content> {
  const content: Content = { schema, live: {}, draft: {} }
  await Promise.all([
    ...GLOBALS.map(async (slug) => {
      const [live, draft] = await Promise.all(
        ['false', 'true'].map((value) =>
          api<Doc>(`globals/${slug}`, { locale: 'all', draft: value }),
        ),
      )
      if (live._status === 'published') content.live[slug] = live
      content.draft[slug] = draft
    }),
    ...COLLECTIONS.map(async (slug) => {
      const [live, draft] = await Promise.all(
        ['false', 'true'].map((value) =>
          api<{ docs: Doc[] }>(slug, { locale: 'all', limit: '0', draft: value }),
        ),
      )
      for (const doc of live.docs)
        if (doc._status === 'published') content.live[`${slug}/${doc.id}`] = doc
      // verzija obrisanog dokumenta ostane bez `id`
      for (const doc of draft.docs) if (doc.id) content.draft[`${slug}/${doc.id}`] = doc
    }),
  ])
  return content
}

/** `hero.intro` → `{ hero: { intro } }`; ostala polja u grupi ostaju kakva jesu. */
function toBody(changes: Change[]): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  for (const { path, value } of changes) {
    const keys = path.split('.')
    const last = keys.pop()!
    let parent = body
    for (const key of keys) parent = (parent[key] ??= {}) as Record<string, unknown>
    parent[last] = value
  }
  return body
}

/** Sprema izmjene jednog dokumenta na jednom jeziku kao skicu. */
export const saveChanges = (changes: Change[]): Promise<unknown> => {
  const [{ doc, locale }] = changes
  return api(
    urlOf(doc),
    { locale, draft: 'true', autosave: 'true' },
    { method: methodOf(doc), body: { ...toBody(changes), _status: 'draft' } },
  )
}

/** Nova stavka kao skica; vraća je na svim jezicima, kao `loadContent`. */
export async function createDraft(collection: string, data: object): Promise<Doc> {
  const { doc } = await api<{ doc: Doc }>(
    collection,
    { locale: defaultLocale, draft: 'true' },
    { method: 'POST', body: { ...data, _status: 'draft' } },
  )
  return api<Doc>(`${collection}/${doc.id}`, { locale: 'all', draft: 'true' })
}

/** Objavljuje zadnju skicu na svim jezicima; obavezna polja provjeravaju se na hrvatskom. */
export const publish = (doc: string): Promise<unknown> =>
  api(
    urlOf(doc),
    { locale: defaultLocale },
    { method: methodOf(doc), body: { _status: 'published' } },
  )

export const erase = (doc: string): Promise<unknown> => api(urlOf(doc), {}, { method: 'DELETE' })

export type Photo = {
  id: number
  alt?: string | null
  url?: string | null
  filename?: string | null
  sizes?: { thumb?: { url?: string | null } }
}

export const loadPhotos = async (): Promise<Photo[]> =>
  (await api<{ docs: Photo[] }>('media', { limit: '24', sort: '-createdAt' })).docs

export async function uploadPhoto(file: File, alt: string): Promise<Photo> {
  const body = new FormData()
  body.append('file', file)
  body.append('_payload', JSON.stringify({ alt }))
  return (await api<{ doc: Photo }>('media', { locale: defaultLocale }, { method: 'POST', body }))
    .doc
}

type Version = { parent?: number | { id: number }; createdAt: string; version: Doc }

export type PastVersion = { doc: string; at: number; content: Doc }

/** Objavljene verzije svih dokumenata, od najnovije. Payload ih čuva ograničen broj po dokumentu. */
export async function loadPublished(): Promise<PastVersion[]> {
  const query = {
    locale: 'all',
    limit: '200',
    sort: '-createdAt',
    'where[version._status][equals]': 'published',
  }
  const all = await Promise.all([
    ...GLOBALS.map(async (slug) =>
      (await api<{ docs: Version[] }>(`globals/${slug}/versions`, query)).docs.map((v) => ({
        doc: slug,
        at: Date.parse(v.createdAt),
        content: v.version,
      })),
    ),
    ...COLLECTIONS.map(async (slug) =>
      (await api<{ docs: Version[] }>(`${slug}/versions`, query)).docs.map((v) => ({
        doc: `${slug}/${typeof v.parent === 'object' ? v.parent?.id : v.parent}`,
        at: Date.parse(v.createdAt),
        content: v.version,
      })),
    ),
  ])
  return all.flat().sort((a, b) => b.at - a.at)
}
