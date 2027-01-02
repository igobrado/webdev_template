import { generateKeyBetween } from 'payload/shared'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { cms } from '@/cms.config'
import { BLANK } from '../protocol'
import type { FieldInfo, Schema } from '../schema'

// Sav sadržaj stranice u pregledniku: objavljeno i skica, kakve ih vraća API uz `locale=all`. Iz razlike nastaje popis
// promjena, a iz skice popis praznih mjesta.

export type Doc = Record<string, unknown> & { updatedAt?: string; createdAt?: string }
/** Ključ dokumenta je `home` ili `services/3`; nikad objavljen dokument nije u `live`. */
export type Content = { schema: Schema; live: Record<string, Doc>; draft: Record<string, Doc> }

/** Izmjena jednog polja. Za polja bez prijevoda jezik nije bitan. */
export type Change = { locale: Locale; doc: string; path: string; value: unknown }

export const GLOBALS = Object.keys(cms.globals)
export const COLLECTIONS = Object.keys(cms.collections)

const slugOf = (doc: string): string => doc.split('/')[0]
export const fieldOf = (content: Content, doc: string, path: string): FieldInfo | undefined =>
  content.schema[slugOf(doc)]?.[path]

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Uz `locale=all` prevedeno polje je objekt po jeziku. */
const isLocalized = (value: unknown): value is Partial<Record<Locale, unknown>> =>
  isObject(value) &&
  Object.keys(value).length > 0 &&
  Object.keys(value).every((key) => (locales as readonly string[]).includes(key))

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

function write(doc: Doc, { path, locale, value }: Change, isTranslated: boolean): Doc {
  const keys = path.split('.')
  const last = keys.pop()!
  const next = structuredClone(doc)
  let parent = next as Record<string, unknown>
  for (const key of keys) parent = (parent[key] ??= {}) as Record<string, unknown>
  const current = parent[last]
  // prazno polje samo ne otkriva ima li prijevod, pa to kaže shema
  parent[last] = isTranslated
    ? { ...(isLocalized(current) ? current : {}), [locale]: value }
    : withLocale(current, value, locale)
  return next
}

export function applyChanges(content: Content, changes: Change[]): Content {
  const draft = { ...content.draft }
  for (const change of changes) {
    const isTranslated = Boolean(fieldOf(content, change.doc, change.path)?.localized)
    if (draft[change.doc]) draft[change.doc] = write(draft[change.doc], change, isTranslated)
  }
  return { ...content, draft }
}

type LexicalText = { root: { children: { children: unknown[] }[] } }

/** Oblikovani tekst, izravno ili po jezicima. */
const isRichText = (value: unknown): boolean =>
  isLocalized(value)
    ? Object.values(value).some(isRichText)
    : isObject(value) && isObject(value.root)

/**
 * Tekst upisan na stranici → izmjena polja. Tekst unutar blokova (`layout.0.content.2`) sprema se zajedno s cijelim
 * poljem, jer API ne zna promijeniti samo jedan odlomak.
 */
export function textChange(
  content: Content,
  { locale, target, value }: { locale: Locale; target: string; value: string },
): Change {
  const [doc, path] = target.split(':')
  const [field, row, part, ...rest] = path.split('.')
  if (fieldOf(content, doc, field)?.kind !== 'rows') return { locale, doc, path, value }

  const source = at(content.draft[doc], field)
  const rows = structuredClone(inLocale(source, locale)) as Record<string, unknown>[]
  const block = rows[Number(row)]
  if (isRichText(at(source, `${row}.${part}`))) {
    // neprevedeni blok na stranici pokazuje hrvatski tekst, pa se od njega i kreće
    block[part] ??= structuredClone(at(inLocale(source, defaultLocale), `${row}.${part}`))
    const paragraph = (block[part] as LexicalText).root.children[Number(rest[0])]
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
  return { locale, doc, path: field, value: rows }
}

/** Izmjene koje vraćaju sadašnje stanje. */
export const inverse = (content: Content, changes: Change[]): Change[] =>
  changes.map((change) => ({
    ...change,
    value: read(content.draft[change.doc], change.path, change.locale) ?? null,
  }))

/** Dokumenti kolekcije iz skice, redom sa stranice i bez obrisanih. */
export const listOf = (content: Content, collection: string, from = content.draft) =>
  Object.entries(from)
    .filter(([key, doc]) => key.startsWith(`${collection}/`) && !doc.removed)
    .map(([key, doc]) => ({ key, id: Number(key.split('/')[1]), doc }))
    .sort((a, b) => {
      const [x, y] = [String(a.doc._order ?? ''), String(b.doc._order ?? '')]
      return x < y ? -1 : x > y ? 1 : a.id - b.id
    })

/** Mjesto iza svih postojećih, za novu stavku. */
export const lastOrder = (content: Content, collection: string): string =>
  generateKeyBetween((listOf(content, collection).at(-1)?.doc._order as string) ?? null, null)

/** Pomak za jedno mjesto; ako kolekcija ima `group`, samo unutar iste skupine. */
export function moved(content: Content, key: string, step: -1 | 1): Change | null {
  const collection = slugOf(key)
  const list = listOf(content, collection)
  const by = cms.collections[collection].group
  const group = by ? list.filter(({ doc }) => doc[by] === content.draft[key]?.[by]) : list
  const target = group[group.findIndex((item) => item.key === key) + step]
  if (!target) return null
  const beyond = list[list.indexOf(target) + step]
  const orders = [target, beyond].map((item) => (item?.doc._order as string | undefined) ?? null)
  const value =
    step < 0 ? generateKeyBetween(orders[1], orders[0]) : generateKeyBetween(orders[0], orders[1])
  return { locale: defaultLocale, doc: key, path: '_order', value }
}

// ---------------------------------------------------------------- popis promjena

const COMMON_LABELS: Record<string, string> = { _order: 'položaj', slug: 'adresa stranice' }

/** Naziv dokumenta kakav vlasnik prepoznaje. */
export function nameOf(content: Content, key: string): string {
  const slug = slugOf(key)
  if (cms.globals[slug]) return cms.globals[slug].label
  const { name, prefix = '', unnamed } = cms.collections[slug]
  const value = textOf(content.draft[key] ?? content.live[key], name)
  return value && !value.startsWith('[') ? prefix + value : unnamed
}

/** Naziv polja uz naziv dokumenta; globali se dijele na dijelove stranice. */
function labelOf(content: Content, { doc, path }: Change): string {
  const slug = slugOf(doc)
  const name = nameOf(content, doc)
  if (cms.globals[slug]) return cms.globals[slug].sections?.[path.split('.')[0]] ?? name
  const fallback = fieldOf(content, doc, path)?.label
  const label =
    cms.collections[slug].labels?.[path] ??
    COMMON_LABELS[path] ??
    (fallback ? fallback.charAt(0).toLowerCase() + fallback.slice(1) : 'ostalo')
  return `${name}, ${label}`
}

export type Difference = {
  doc: string
  label: string
  detail: string
  /** izmjene koje vraćaju objavljeno stanje */
  undo: Change[]
}

// održava ih Payload
const IGNORED = new Set(['id', 'createdAt', 'updatedAt', '_status', 'globalType'])
const isDerived = (doc: string, path: string): boolean =>
  Boolean(cms.collections[slugOf(doc)]?.derived?.includes(path))

// za stranicu je svejedno je li polje prazno, isključeno ili nikad upisano
const plain = (value: unknown): string => JSON.stringify(value || null)
const same = (a: unknown, b: unknown): boolean => plain(a) === plain(b)

/** Sva različita polja, jezik po jezik. */
function compare(
  content: Content,
  doc: string,
  live: Doc,
  draft: Doc,
  prefix = '',
): (Change & { now: unknown })[] {
  const keys = new Set([...Object.keys(live), ...Object.keys(draft)])
  return [...keys].flatMap((key) => {
    const path = prefix + key
    if (!prefix && (IGNORED.has(key) || isDerived(doc, key))) return []
    const [was, now] = [live[key], draft[key]]
    if (fieldOf(content, doc, path)?.kind === 'rows' || isLocalized(was) || isLocalized(now)) {
      return locales.flatMap((locale) => {
        const [value, current] = [inLocale(was, locale), inLocale(now, locale)]
        return same(value, current) ? [] : [{ locale, doc, path, value, now: current }]
      })
    }
    if (isObject(was) || isObject(now))
      return compare(content, doc, (was ?? {}) as Doc, (now ?? {}) as Doc, `${path}.`)
    return same(was, now)
      ? []
      : [{ locale: defaultLocale, doc, path, value: was ?? null, now: now ?? null }]
  })
}

function describe(content: Content, { doc, path, now }: Change & { now: unknown }): string {
  if (path === '_order') return 'Novi redoslijed'
  const { kind, relationTo, options } = fieldOf(content, doc, path) ?? {}
  if (kind === 'upload') return now ? 'Nova fotografija' : 'Fotografija uklonjena'
  if (kind === 'rows') return 'Promijenjen tekst'
  if (kind === 'choice') return options?.[String(now)] ?? '(prazno)'
  if (kind === 'relation') {
    const name = relationTo && cms.collections[relationTo]?.name
    return (name && textOf(content.draft[`${relationTo}/${now}`], name)) || '(prazno)'
  }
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
    const collection = slugOf(doc)
    if (!live[doc]) {
      if (draft[doc].removed) return []
      const canRemove = Boolean(fieldOf(content, doc, 'removed'))
      return [{ doc, label: name, detail: 'Dodano', undo: canRemove ? mark(true) : [] }]
    }
    if (draft[doc].removed) return [{ doc, label: name, detail: 'Obrisano', undo: mark(false) }]
    return compare(content, doc, live[doc], draft[doc])
      .filter(({ path }) => path !== '_order' || isReordered[collection])
      .map(({ now, ...undo }) => {
        const label = labelOf(content, undo)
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
  compare(content, doc, target, content.draft[doc])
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
  /** stavka koja mora biti odabrana na stranici da se tekst vidi */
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

/** Polja koja se uređuju u Postavkama, i kad se vide i na stranici. */
const inSettings = new Set(cms.settings.flatMap(({ fields }) => fields.map(({ target }) => target)))

/** Podaci koje vlasnik još nije upisao, redom iz `cms.config.ts`. */
export function blanks(content: Content): Blank[] {
  const inDoc = (doc: string, page: string, pick?: string, only = ''): Blank[] =>
    texts(inLocale(content.draft[doc], defaultLocale))
      .filter(([path]) => path.startsWith(only) && !isDerived(doc, path))
      .flatMap(([path, text]) =>
        [...text.matchAll(BLANK)].map(([token]) => ({
          target: `${doc}:${path}`,
          label: readable(token),
          token,
          page: inSettings.has(`${doc}:${path}`) ? 'postavke' : page,
          pick,
        })),
      )
  const first = (collection: string) => listOf(content, collection)[0]?.id

  return cms.blanks.flatMap((source): Blank[] => {
    if ('empty' in source) {
      const { empty: target, label, page } = source
      const [doc, path] = target.split(':')
      return at(content.draft[doc], path) ? [] : [{ target, label, page }]
    }
    if ('doc' in source)
      return inDoc(source.doc, source.page, source.pick?.(first), source.only && `${source.only}.`)
    const { collection, page } = source
    const isPicked = cms.collections[collection].pick
    return listOf(content, collection).flatMap(({ key, id }) =>
      inDoc(key, page === 'own' ? key : page, isPicked ? String(id) : undefined),
    )
  })
}
