import { defaultLocale, type Locale } from '@/i18n/config'

/** Izmjena jednog polja; `doc` je `home` ili `services/3`, kao u lib/edit.ts. */
export type Change = { locale: Locale; doc: string; path: string; value: string }

/** Dokument koji čeka objavu. */
export type Waiting = {
  doc: string
  label: string
  /** mijenjan sada, na ovom ekranu */
  isMine: boolean
  /** nikad objavljen, pa ga posjetitelji još ne vide */
  isNew: boolean
  updatedAt?: string
}

const GLOBALS: Record<string, string> = {
  home: 'Početna stranica',
  interface: 'Izbornik i poruke',
  'site-settings': 'Podaci o firmi',
  'stories-page': 'Naslovi na pričama',
}
const COLLECTIONS: Record<string, { label: string; title: string }> = {
  services: { label: 'Odgovor', title: 'title' },
  testimonials: { label: 'Iskustvo', title: 'author' },
  stories: { label: 'Priča', title: 'title' },
}

/** „Što posjetitelj ima” nema skicu: spremljeno je odmah javno, pa čeka gumb Objavi. */
export const hasDraft = (doc: string): boolean => !doc.startsWith('subjects/')

type ApiErrors = {
  errors?: { message?: string; data?: { errors?: { label?: string; message?: string }[] } }[]
}

async function api<T>(path: string, query: Record<string, string>, body?: object): Promise<T> {
  // bez `fallback-locale=none` prazan bi se engleski popunio hrvatskim i tako spremio
  const params = new URLSearchParams({ depth: '0', 'fallback-locale': 'none', ...query })
  const response = await fetch(`/api/${path}?${params}`, {
    credentials: 'include',
    ...(body && {
      method: path.startsWith('globals/') ? 'POST' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      // zadnja izmjena stigne i ako se stranica upravo zatvara
      keepalive: true,
    }),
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

/** `hero.intro` → `{ hero: { intro } }`; ostala polja u grupi ostaju kakva jesu. */
function toBody(changes: Change[]): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  for (const { path, value } of changes) {
    const keys = path.split('.')
    const last = keys.pop()!
    let at = body
    for (const key of keys) at = (at[key] ??= {}) as Record<string, unknown>
    at[last] = value
  }
  return body
}

/** Sprema izmjene jednog dokumenta na jednom jeziku: kao skicu, ili izravno ako je dokument nema. */
export const saveChanges = (changes: Change[]): Promise<unknown> => {
  const [{ doc, locale }] = changes
  return hasDraft(doc)
    ? api(
        urlOf(doc),
        { locale, draft: 'true', autosave: 'true' },
        { ...toBody(changes), _status: 'draft' },
      )
    : api(urlOf(doc), { locale }, toBody(changes))
}

/** Objavljuje zadnju skicu na svim jezicima; obavezna polja provjeravaju se na hrvatskom. */
export const publish = (doc: string): Promise<unknown> =>
  api(urlOf(doc), { locale: defaultLocale }, { _status: 'published' })

type Doc = { id: number; _status?: string; updatedAt?: string } & Record<string, unknown>

/** Sve što ima neobjavljenu skicu; prvo ono mijenjano na ovom ekranu. */
export async function findWaiting(mine: Set<string>): Promise<Waiting[]> {
  const globals = Object.entries(GLOBALS).map(async ([slug, label]): Promise<Waiting[]> => {
    const latest = await api<Doc>(`globals/${slug}`, { draft: 'true', locale: defaultLocale })
    if (latest._status !== 'draft') return []
    const { updatedAt } = latest
    return [{ doc: slug, label, isMine: mine.has(slug), isNew: false, updatedAt }]
  })
  const collections = Object.entries(COLLECTIONS).map(
    async ([slug, { label, title }]): Promise<Waiting[]> => {
      const query = { locale: defaultLocale, limit: '0' }
      const [latest, current] = await Promise.all([
        api<{ docs: Doc[] }>(slug, { ...query, draft: 'true' }),
        api<{ docs: Doc[] }>(slug, query),
      ])
      const live = new Set(current.docs.filter((d) => d._status === 'published').map((d) => d.id))
      return latest.docs
        .filter((d) => d._status === 'draft')
        .map((d) => ({
          doc: `${slug}/${d.id}`,
          label: `${label}: ${d[title] || 'bez naslova'}`,
          isMine: mine.has(`${slug}/${d.id}`),
          isNew: !live.has(d.id),
          updatedAt: d.updatedAt,
        }))
    },
  )
  const all = (await Promise.all([...globals, ...collections])).flat()
  return all.sort((a, b) => Number(b.isMine) - Number(a.isMine))
}
