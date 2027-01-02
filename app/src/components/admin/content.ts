import { generateKeyBetween } from 'payload/shared'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { DRAWINGS } from '@/lib/drawings'
import { BLANK } from '@/lib/edit'

// Sav sadržaj stranice u pregledniku: objavljeno i skica, kakve ih vraća API uz `locale=all`. Iz razlike nastaje popis
// promjena, a iz skice popis praznih mjesta.

export type Doc = Record<string, unknown> & { updatedAt?: string; createdAt?: string }
/** `home` ili `services/3`; nikad objavljen dokument nije u `live`. */
export type Content = { live: Record<string, Doc>; draft: Record<string, Doc> }

/** Izmjena jednog polja. Za polja bez prijevoda jezik nije bitan. */
export type Change = { locale: Locale; doc: string; path: string; value: unknown }

export const GLOBALS = ['home', 'stories-page', 'interface', 'site-settings'] as const
export const COLLECTIONS = ['subjects', 'services', 'testimonials', 'stories', 'pages'] as const
export type CollectionName = (typeof COLLECTIONS)[number]

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Uz `locale=all` prevedeno polje je objekt po jeziku. */
const isLocalized = (value: unknown): value is Partial<Record<Locale, unknown>> =>
  isObject(value) &&
  Object.keys(value).length > 0 &&
  Object.keys(value).every((key) => (locales as readonly string[]).includes(key))

// prazno polje ne otkriva ima li prijevod, pa su ova navedena
const SHARED =
  /^(_order|removed|subject|drawing|service|photo|person\.photo|siteName|phone|contactEmail|inquiryNotifyTo|business\..+|(seo|meta)\.image|showIn(Nav|Footer))$/

const at = (value: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((v, key) => (v as Record<string, unknown> | null)?.[key], value)

/** Ista vrijednost na jednom jeziku, sa svim ugniježđenim poljima. */
function inLocale(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((item) => inLocale(item, locale))
  if (isLocalized(value)) return value[locale] ?? null
  if (!isObject(value)) return value
  // tako API vraća polje bez ijednog prijevoda
  if (Object.keys(value).length === 0) return null
  return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, inLocale(v, locale)]))
}

/** Obrnuto od `inLocale`: vrijednost jednog jezika upisuje u postojeću, drugi jezici ostaju. */
function withLocale(current: unknown, value: unknown, locale: Locale): unknown {
  if (isLocalized(current)) return { ...current, [locale]: value }
  if (Array.isArray(value)) {
    const rows = Array.isArray(current) ? current : []
    return value.map((item, i) => withLocale(rows[i], item, locale))
  }
  if (!isObject(value) || !isObject(current)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, v]) => [key, withLocale(current[key], v, locale)]),
  )
}

export const read = (doc: Doc | undefined, path: string, locale: Locale): unknown =>
  inLocale(at(doc, path), locale)

/** Tekst na zadanom jeziku, za nazive u sučelju. */
export const textOf = (doc: Doc | undefined, path: string, locale = defaultLocale): string => {
  const value = read(doc, path, locale)
  return typeof value === 'string' ? value : ''
}

function write(doc: Doc, { path, locale, value }: Change): Doc {
  const keys = path.split('.')
  const last = keys.pop()!
  const next = structuredClone(doc)
  let parent = next as Record<string, unknown>
  for (const key of keys) parent = (parent[key] ??= {}) as Record<string, unknown>
  const current = parent[last]
  parent[last] =
    SHARED.test(path) || path === 'layout'
      ? withLocale(current, value, locale)
      : { ...(isLocalized(current) ? current : {}), [locale]: value }
  return next
}

export function applyChanges(content: Content, changes: Change[]): Content {
  const draft = { ...content.draft }
  for (const change of changes) {
    if (draft[change.doc]) draft[change.doc] = write(draft[change.doc], change)
  }
  return { ...content, draft }
}

type LexicalText = { root: { children: { children: unknown[] }[] } }

/**
 * Tekst upisan na stranici → izmjena polja. Tekst unutar blokova (`layout.0.content.2`) sprema se zajedno s cijelim
 * sadržajem stranice, jer API ne zna promijeniti samo jedan odlomak.
 */
export function textChange(
  content: Content,
  { locale, target, value }: { locale: Locale; target: string; value: string },
): Change {
  const [doc, path] = target.split(':')
  const [field, row, part, ...rest] = path.split('.')
  if (field !== 'layout') return { locale, doc, path, value }

  const source = at(content.draft[doc], 'layout')
  const layout = structuredClone(inLocale(source, locale)) as Record<string, unknown>[]
  const block = layout[Number(row)]
  if (part === 'content') {
    // neprevedeni blok na stranici pokazuje hrvatski tekst, pa se od njega i kreće
    block.content ??= structuredClone(at(inLocale(source, defaultLocale), `${row}.content`))
    const paragraph = (block.content as LexicalText).root.children[Number(rest[0])]
    paragraph.children = value
      .split('\n')
      .flatMap((text, i) => [
        ...(i > 0 ? [{ type: 'linebreak', version: 1 }] : []),
        ...(text
          ? [{ type: 'text', text, mode: 'normal', style: '', detail: 0, format: 0, version: 1 }]
          : []),
      ])
  } else {
    const keys = [part, ...rest]
    const last = keys.pop()!
    const parent = keys.length > 0 ? at(block, keys.join('.')) : block
    ;(parent as Record<string, unknown>)[last] = value
  }
  return { locale, doc, path: 'layout', value: layout }
}

/** Izmjene koje vraćaju sadašnje stanje. */
export const inverse = (content: Content, changes: Change[]): Change[] =>
  changes.map((change) => ({
    ...change,
    value: read(content.draft[change.doc], change.path, change.locale) ?? null,
  }))

/** Dokumenti kolekcije iz skice, redom sa stranice i bez obrisanih. */
export const listOf = (content: Content, collection: CollectionName, from = content.draft) =>
  Object.entries(from)
    .filter(([key, doc]) => key.startsWith(`${collection}/`) && !doc.removed)
    .map(([key, doc]) => ({ key, id: Number(key.split('/')[1]), doc }))
    .sort((a, b) => {
      const [x, y] = [String(a.doc._order ?? ''), String(b.doc._order ?? '')]
      return x < y ? -1 : x > y ? 1 : a.id - b.id
    })

/** Mjesto iza svih postojećih, za novu stavku. */
export const lastOrder = (content: Content, collection: CollectionName): string =>
  generateKeyBetween((listOf(content, collection).at(-1)?.doc._order as string) ?? null, null)

/** Pomak za jedno mjesto; rečenice se pomiču među rečenicama istog početka. */
export function moved(content: Content, key: string, step: -1 | 1): Change | null {
  const collection = key.split('/')[0] as CollectionName
  const list = listOf(content, collection)
  const own = content.draft[key]?.subject
  const group = collection === 'services' ? list.filter(({ doc }) => doc.subject === own) : list
  const target = group[group.findIndex((item) => item.key === key) + step]
  if (!target) return null
  const beyond = list[list.indexOf(target) + step]
  const orders = [target, beyond].map((item) => (item?.doc._order as string | undefined) ?? null)
  const value =
    step < 0 ? generateKeyBetween(orders[1], orders[0]) : generateKeyBetween(orders[0], orders[1])
  return { locale: defaultLocale, doc: key, path: '_order', value }
}

// ---------------------------------------------------------------- popis promjena

const SECTIONS: Record<string, string> = {
  'home.hero': 'Prvi ekran',
  'home.answer': 'Odgovor, naslovi',
  'home.other': 'Nešto drugo',
  'home.services': 'Popis usluga',
  'home.person': 'Tko dolazi',
  'home.testimonials': 'Iskustva',
  'home.inquiry': 'Obrazac za upit',
  'interface.nav': 'Izbornik',
  'interface.errors': 'Greške u obrascu',
  'interface.notFound': 'Nepostojeća stranica',
  'site-settings.business': 'Lokacija',
  'site-settings.seo': 'Google i dijeljenje',
  'site-settings': 'Podaci o firmi',
  'stories-page': 'Priče s terena, naslovi',
}

const FIELDS: Record<string, string> = {
  label: 'gumb',
  word: 'riječ u rečenici',
  ending: 'rečenica',
  title: 'naziv',
  explain: 'objašnjenje',
  prepare: 'što klijent pripremi',
  work: 'što radite',
  done: 'što dobije na kraju',
  pageTitle: 'naslov stranice',
  more: 'dodatni tekst',
  subject: 'što posjetitelj ima',
  drawing: 'skica',
  quote: 'izjava',
  author: 'ime',
  detail: 'posao i mjesto',
  place: 'mjesto i godina',
  problem: 'problem',
  result: 'završetak',
  photo: 'fotografija',
  service: 'ista situacija na početnoj',
  slug: 'adresa stranice',
  intro: 'uvod',
  layout: 'tekst',
  _order: 'položaj',
  showInNav: 'prikaz u izborniku',
  showInFooter: 'prikaz u podnožju',
}

const NAMES: Record<CollectionName, [field: string, prefix: string, unnamed: string]> = {
  subjects: ['label', 'Izbor: ', 'Izbor'],
  services: ['title', '', 'Rečenica bez naziva'],
  testimonials: ['author', 'Iskustvo: ', 'Iskustvo klijenta'],
  stories: ['title', 'Priča: ', 'Priča bez naslova'],
  pages: ['title', '', 'Stranica bez naslova'],
}

/** Naziv dokumenta kakav vlasnik prepoznaje. */
export function nameOf(content: Content, key: string): string {
  const [collection] = key.split('/')
  if (!key.includes('/')) return SECTIONS[key] ?? 'Početna'
  const [field, prefix, unnamed] = NAMES[collection as CollectionName]
  const name = textOf(content.draft[key] ?? content.live[key], field)
  return name && !name.startsWith('[') ? prefix + name : unnamed
}

export type Difference = {
  doc: string
  label: string
  detail: string
  /** izmjene koje vraćaju objavljeno stanje */
  undo: Change[]
}

// gumb nastaje iz rečenice, a ostalo održava Payload
const IGNORED = new Set(['id', 'createdAt', 'updatedAt', '_status', 'globalType', 'button'])

// za stranicu je svejedno je li polje prazno, isključeno ili nikad upisano
const plain = (value: unknown): string => JSON.stringify(value || null)
const same = (a: unknown, b: unknown): boolean => plain(a) === plain(b)

/** Sva različita polja, jezik po jezik. */
function compare(doc: string, live: Doc, draft: Doc, prefix = ''): (Change & { now: unknown })[] {
  const keys = new Set([...Object.keys(live), ...Object.keys(draft)])
  return [...keys].flatMap((key) => {
    const path = prefix + key
    if (!prefix && IGNORED.has(key)) return []
    const [was, now] = [live[key], draft[key]]
    if (path === 'layout' || isLocalized(was) || isLocalized(now)) {
      return locales.flatMap((locale) => {
        const [value, current] = [inLocale(was, locale), inLocale(now, locale)]
        return same(value, current) ? [] : [{ locale, doc, path, value, now: current }]
      })
    }
    if (isObject(was) || isObject(now))
      return compare(doc, (was ?? {}) as Doc, (now ?? {}) as Doc, `${path}.`)
    return same(was, now)
      ? []
      : [{ locale: defaultLocale, doc, path, value: was ?? null, now: now ?? null }]
  })
}

function describe(content: Content, { doc, path, now }: Change & { now: unknown }): string {
  const field = path.split('.').at(-1)
  if (field === '_order') return 'Novi redoslijed'
  if (field === 'photo' || field === 'image')
    return now ? 'Nova fotografija' : 'Fotografija uklonjena'
  if (field === 'drawing') return DRAWINGS[now as keyof typeof DRAWINGS]
  if (field === 'subject') return textOf(content.draft[`subjects/${now}`], 'label') || '(prazno)'
  if (field === 'service') return textOf(content.draft[`services/${now}`], 'title') || '(prazno)'
  if (field === 'layout') return `Promijenjen tekst na stranici ${nameOf(content, doc)}`
  if (typeof now === 'boolean') return now ? 'Uključeno' : 'Isključeno'
  return now ? String(now).trim() : '(prazno)'
}

/** Što bi objava promijenila na stranici. */
export function differences(content: Content): Difference[] {
  const { live, draft } = content
  // ključ položaja može biti drugi, a redoslijed isti
  const isReordered = Object.fromEntries(
    COLLECTIONS.map((name) => {
      const order = (from: Content['draft'], other: Content['draft']) =>
        listOf(content, name, from)
          .map(({ key }) => key)
          .filter((key) => other[key] && !other[key].removed)
          .join()
      return [name, order(live, draft) !== order(draft, live)]
    }),
  )
  return Object.keys(draft).flatMap((doc): Difference[] => {
    const name = nameOf(content, doc)
    const mark = (value: boolean): Change[] => [
      { locale: defaultLocale, doc, path: 'removed', value },
    ]
    const collection = doc.split('/')[0]
    if (!live[doc]) {
      if (draft[doc].removed) return []
      const canRemove = collection !== 'subjects' && collection !== 'pages'
      return [{ doc, label: name, detail: 'Dodano', undo: canRemove ? mark(true) : [] }]
    }
    if (draft[doc].removed) return [{ doc, label: name, detail: 'Obrisano', undo: mark(false) }]
    return compare(doc, live[doc], draft[doc])
      .filter(({ path }) => path !== '_order' || isReordered[collection])
      .map(({ now, ...undo }) => {
        const label = doc.includes('/')
          ? `${name}, ${FIELDS[undo.path] ?? 'ostalo'}`
          : (SECTIONS[`${doc}.${undo.path.split('.')[0]}`] ?? SECTIONS[doc] ?? 'Početna')
        return {
          doc,
          label: undo.locale === defaultLocale ? label : `${label} (engleski)`,
          detail: describe(content, { ...undo, now }),
          undo: [undo],
        }
      })
  })
}

/** Razlika prema starijem stanju, kao izmjene skice. */
export const changesTo = (content: Content, doc: string, target: Doc): Change[] =>
  compare(doc, target, content.draft[doc])
    // položaj i adresa pripadaju sadašnjem rasporedu
    .filter(({ path }) => path !== '_order' && path !== 'slug' && at(target, path) !== undefined)
    .map(({ locale, path, value }) => ({ locale, doc, path, value }))

// ---------------------------------------------------------------- prazna mjesta

export type Blank = {
  /** dokument i polje kao u `data-edit` */
  target: string
  label: string
  /** tekst praznog mjesta; nema ga kad je prazno cijelo polje */
  token?: string
  /** stranica na kojoj se vidi, ili `postavke` */
  page: string
  /** rečenica koja mora biti odabrana da se tekst vidi */
  pick?: string
}

/** „[BROJ OVLAŠTENJA]” → „Broj ovlaštenja”; kratice poput OIB i IBAN ostaju. */
const readable = (token: string): string => {
  const name = token.slice(1, -1)
  return /^\p{Lu}{2,4}$/u.test(name) ? name : name.charAt(0) + name.slice(1).toLowerCase()
}

/** Tekstovi dokumenta na hrvatskom, s putom kakav ima `data-edit`. */
function texts(value: unknown, path = ''): [path: string, text: string][] {
  if (typeof value === 'string') return [[path, value]]
  if (!value || typeof value !== 'object') return []
  const root = (value as Partial<LexicalText>).root
  if (root) {
    return root.children.map(({ children = [] }, i) => [
      `${path}.${i}`,
      children.map((node) => (node as { text?: string }).text ?? '').join(''),
    ])
  }
  return Object.entries(value).flatMap(([key, v]) =>
    IGNORED.has(path ? '' : key) ? [] : texts(v, path ? `${path}.${key}` : key),
  )
}

/** Podaci koje vlasnik još nije upisao, redom kojim stoje na stranici. */
export function blanks(content: Content, settings: Set<string>): Blank[] {
  const inDoc = (doc: string, page: string, pick?: string, only?: string): Blank[] =>
    texts(inLocale(content.draft[doc], defaultLocale))
      .filter(([path]) => !only || path.startsWith(only))
      .flatMap(([path, text]) =>
        [...text.matchAll(BLANK)].map(([token]) => ({
          target: `${doc}:${path}`,
          label: readable(token),
          token,
          page: settings.has(`${doc}:${path}`) ? 'postavke' : page,
          pick,
        })),
      )
  const empty = (target: string, label: string, page: string): Blank[] => {
    const [doc, path] = target.split(':')
    return at(content.draft[doc], path) ? [] : [{ target, label, page }]
  }
  const subject = listOf(content, 'subjects')[0]?.id
  return [
    ...inDoc('home', 'home', undefined, 'hero.'),
    ...inDoc('home', 'home', undefined, 'answer.'),
    ...listOf(content, 'services').flatMap(({ key, id }) => inDoc(key, 'home', String(id))),
    ...inDoc('home', 'home', `drugo-${subject}`, 'other.'),
    ...inDoc('home', 'home', undefined, 'services.'),
    ...empty('home:person.photo', 'Vaša fotografija', 'home'),
    ...inDoc('home', 'home', undefined, 'person.'),
    ...inDoc('home', 'home', undefined, 'testimonials.'),
    ...listOf(content, 'testimonials').flatMap(({ key }) => inDoc(key, 'home')),
    ...inDoc('home', 'home', undefined, 'inquiry.'),
    ...inDoc('interface', 'home'),
    ...inDoc('stories-page', 'stories'),
    ...listOf(content, 'stories').flatMap(({ key }) => inDoc(key, 'stories')),
    ...listOf(content, 'pages').flatMap(({ key }) => inDoc(key, key)),
    ...inDoc('site-settings', 'home'),
    ...empty('site-settings:phone', 'Telefon', 'postavke'),
    ...empty('site-settings:business.areas', 'Gdje radite', 'postavke'),
  ]
}
