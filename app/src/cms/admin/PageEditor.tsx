'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { cms } from '@/cms.config'
import { href } from '@/i18n/routes'
import {
  EDIT_PARAM,
  PREVIEW_PARAM,
  type EditAct,
  type EditorMessage,
  type PageMessage,
} from '../protocol'
import { Bar, type Tab } from './Bar'
import { ChoiceDialog } from './ChoiceDialog'
import {
  applyChanges,
  blanks,
  COLLECTIONS,
  differences,
  fieldOf,
  inverse,
  lastOrder,
  listOf,
  moved,
  nameOf,
  read,
  textChange,
  textOf,
  type Blank,
  type Change,
  type Content,
} from './content'
import { settingsHref, siteHref } from '../links'
import { createDraft, erase, loadContent, publish, saveChanges } from './api'
import { PhotoDialog } from './PhotoDialog'
import { plural } from './plural'
import { PublishDialog } from './PublishDialog'
import { SettingsPanel } from './SettingsPanel'
import type { Schema } from '../schema'

const SAVE_AFTER_MS = 600
const MINE_KEY = 'cms-moje-izmjene'

/** Tekst se vraća na isto mjesto na stranici, ostalo kao izmjene polja. */
type Undo = { turn?: string } & (
  { target: string; locale: Locale; before: string } | { changes: Change[] }
)

type Open = { kind: 'publish' } | { kind: 'photo' | 'choose'; doc: string; path: string }

const keyOf = ({ locale, doc, path }: Change) => `${locale}|${doc}|${path}`

/** Izmjene po dokumentu i jeziku; svaka skupina je jedan zahtjev. */
function grouped(changes: Iterable<Change>): Change[][] {
  const groups = new Map<string, Change[]>()
  for (const change of changes) {
    const key = `${change.locale}|${change.doc}`
    groups.set(key, [...(groups.get(key) ?? []), change])
  }
  return [...groups.values()]
}

// Popis preživi zatvaranje preglednika, pa se sutra zna što je mijenjano ovdje. Bez pohrane vrijedi do osvježavanja.
function rememberedMine(): string[] {
  try {
    return JSON.parse(localStorage.getItem(MINE_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}
function rememberMine(mine: Set<string>) {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify([...mine]))
  } catch {
    // privatni prozor
  }
}

type EditorPage = { key: string; label: string; src: Record<Locale, string> }

/** Sve stranice koje posjetitelj može otvoriti; dokument bez adrese još nema svoju. */
function pagesOf(content: Content): EditorPage[] {
  const sources = (path: (locale: Locale) => string) =>
    Object.fromEntries(
      locales.map((locale) => [locale, `${path(locale)}?${PREVIEW_PARAM}=1&${EDIT_PARAM}=1`]),
    ) as Record<Locale, string>
  return cms.pages.flatMap((page): EditorPage[] => {
    if ('key' in page) {
      const { key, label, route } = page
      return [{ key, label, src: sources((locale) => href(locale, route)) }]
    }
    const { collection, route, prefix = '' } = page
    return listOf(content, collection).flatMap(({ key, doc }) => {
      const slug = textOf(doc, 'slug')
      if (!slug) return []
      const src = sources((locale) =>
        href(locale, route, { slug: textOf(doc, 'slug', locale) || slug }),
      )
      return [{ key, label: prefix + nameOf(content, key), src }]
    })
  })
}

type Props = {
  schema: Schema
  initialPage: string
  initialTab: 'page' | 'settings'
  newInquiries: number | null
}

/** Cijeli admin u jednom ekranu: stranica na kojoj se piše i postavke. Sve se samo sprema kao skica. */
export function PageEditor({ schema, initialPage, initialTab, newInquiries }: Props) {
  const [content, setContent] = useState<Content | null>(null)
  const [tab, setTab] = useState(initialTab)
  const [pageKey, setPageKey] = useState(initialPage)
  const [locale, setLocale] = useState<Locale>(defaultLocale)
  const [section, setSection] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [undo, setUndo] = useState<Undo[]>([])
  const [mine, setMine] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<Open | null>(null)
  const [blank, setBlank] = useState<{ index: number; id: string } | null>(null)
  const router = useRouter()

  const frame = useRef<HTMLIFrameElement>(null)
  /** zadnje stanje, i prije nego što ga React nacrta */
  const latest = useRef<Content | null>(null)
  const pending = useRef(new Map<string, Change>())
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const isReady = useRef(false)
  /** što se šalje stranici čim se učita */
  const wanted = useRef<Blank | null>(null)

  const post = (message: EditorMessage) =>
    frame.current?.contentWindow?.postMessage(message, location.origin)

  const replace = useCallback((next: Content) => {
    latest.current = next
    setContent(next)
  }, [])

  const changeMine = useCallback((run: (mine: Set<string>) => void) => {
    setMine((current) => {
      const next = new Set(current)
      run(next)
      rememberMine(next)
      return next
    })
  }, [])

  const load = useCallback(async () => {
    const next = await loadContent(schema)
    replace(next)
    return next
  }, [replace, schema])

  useEffect(() => {
    // zakašnjeli odgovor napuštenog ekrana ne smije pregaziti novije izmjene
    let isOpen = true
    loadContent(schema)
      .then((next) => {
        if (!isOpen) return
        replace(next)
        setMine(new Set(rememberedMine()))
      })
      .catch((reason: Error) => isOpen && setError(reason.message))
    return () => {
      isOpen = false
    }
  }, [replace, schema])

  const flush = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current)
    // jedno po jedno: dva istodobna spremanja istog dokumenta poništila bi jedno drugo
    const run = queue.current.then(async () => {
      if (pending.current.size === 0) return true
      const batch = grouped(pending.current.values())
      pending.current.clear()
      const failed: string[] = []
      for (const changes of batch) {
        try {
          await saveChanges(changes)
        } catch (reason) {
          failed.push((reason as Error).message)
          // novije upisano u međuvremenu ima prednost
          for (const change of changes) {
            const key = keyOf(change)
            if (!pending.current.has(key)) pending.current.set(key, change)
          }
        }
      }
      setError(failed.length > 0 ? [...new Set(failed)].join(' ') : null)
      setIsSaving(pending.current.size > 0 && failed.length === 0)
      if (failed.length === 0) post({ type: 'edit-saved' })
      return failed.length === 0
    })
    queue.current = run
    return run
  }, [])

  const edit = useCallback(
    (changes: Change[], delay = 0) => {
      if (!latest.current || changes.length === 0) return
      replace(applyChanges(latest.current, changes))
      changeMine((set) => changes.forEach(({ doc }) => set.add(doc)))
      for (const change of changes) pending.current.set(keyOf(change), change)
      setIsSaving(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, delay)
    },
    [replace, changeMine, flush],
  )

  const remember = (entry: Undo) =>
    setUndo((list) => (entry.turn && list.at(-1)?.turn === entry.turn ? list : [...list, entry]))

  /** Izmjena koja se može vratiti gumbom Vrati. */
  const editWithUndo = useCallback(
    (changes: Change[]) => {
      if (!latest.current) return
      remember({ changes: inverse(latest.current, changes) })
      edit(changes)
    },
    [edit],
  )

  const takeBack = useCallback(() => {
    const last = undo.at(-1)
    if (!last || !latest.current) return
    setUndo(undo.slice(0, -1))
    if ('changes' in last) return edit(last.changes)
    const { target, before: value, locale: own } = last
    edit([textChange(latest.current, { locale: own, target, value })])
    post({ type: 'edit-set', target, value })
  }, [undo, edit])

  /** Pokaže tekst na otvorenoj stranici; `pick` je stavka koja prvo mora biti odabrana. */
  const show = useCallback(({ target, token, pick }: Blank) => {
    if (pick) post({ type: 'cms-pick', key: pick })
    post({ type: 'edit-goto', target, blank: token })
  }, [])

  const act = useCallback(
    async (name: EditAct, target: string) => {
      const current = latest.current
      if (!current) return
      if (name === 'photo' || name === 'choose') {
        const [doc, path] = target.split(':')
        return setOpen({ kind: name, doc, path })
      }
      if (name === 'up' || name === 'down') {
        const change = moved(current, target, name === 'up' ? -1 : 1)
        if (change) editWithUndo([change])
        return
      }
      if (name === 'remove') {
        editWithUndo([{ locale: defaultLocale, doc: target, path: 'removed', value: true }])
        toast.success(`Obrisano: ${nameOf(current, target)}. Gumb Vrati vraća natrag.`)
        return
      }
      const [collection, parent] = target.split('/')
      const { template, group, pick: isPicked } = cms.collections[collection] ?? {}
      if (!template) return
      const { data, focus: field } = template
      try {
        const doc = await createDraft(collection, {
          ...data,
          _order: lastOrder(current, collection),
          ...(group && parent && { [group]: Number(parent) }),
        })
        const key = `${collection}/${doc.id}`
        const now = latest.current!
        replace({ ...now, draft: { ...now.draft, [key]: doc } })
        changeMine((set) => set.add(key))
        remember({ changes: [{ locale: defaultLocale, doc: key, path: 'removed', value: true }] })
        post({ type: 'edit-saved' })
        const token = String(read(doc, field, defaultLocale)).match(/\[.+?\]/)?.[0]
        const pick = isPicked ? String(doc.id) : undefined
        show({ target: `${key}:${field}`, token, pick, label: '', page: '' })
      } catch (reason) {
        toast.error((reason as Error).message)
      }
    },
    [editWithUndo, replace, changeMine, show],
  )

  useEffect(() => {
    const onMessage = ({ origin, source, data }: MessageEvent<PageMessage>) => {
      if (origin !== location.origin || source !== frame.current?.contentWindow) return
      if (data?.type === 'edit-ready') {
        isReady.current = true
        if (wanted.current) show(wanted.current)
        wanted.current = null
      } else if (data?.type === 'edit-act') {
        void act(data.act, data.target)
      } else if (data?.type === 'edit-missing') {
        toast.info(
          'Taj se tekst vidi samo u posebnoj situaciji. Promijenite ga u Postavkama, pod Svi obrasci.',
        )
      } else if (data?.type === 'edit-text' && latest.current) {
        const { target, value, before, turn } = data
        edit([textChange(latest.current, { locale, target, value })], SAVE_AFTER_MS)
        remember({ target, locale, before, turn: `stranica-${turn}` })
      }
    }
    const onLeave = (event: BeforeUnloadEvent) => {
      if (pending.current.size === 0) return
      void flush()
      event.preventDefault()
    }
    addEventListener('message', onMessage)
    addEventListener('beforeunload', onLeave)
    return () => {
      removeEventListener('message', onMessage)
      removeEventListener('beforeunload', onLeave)
    }
  }, [locale, act, edit, flush, show])

  const pages = useMemo(() => (content ? pagesOf(content) : []), [content])
  const changes = useMemo(() => (content ? differences(content) : []), [content])
  const todo = useMemo(() => (content ? blanks(content) : []), [content])
  const page = pages.find(({ key }) => key === pageKey) ?? pages[0]
  const own = changes.filter(({ doc }) => mine.has(doc)).length

  /** Drugi dio ekrana tek kad je upisano spremljeno. */
  const go = async (run: () => void) => {
    if (!(await flush())) return
    setUndo([])
    run()
  }
  const openTab = (next: 'page' | 'settings') => {
    setTab(next)
    setFocus(null)
    if (next !== tab) isReady.current = false
    history.replaceState(null, '', next === 'settings' ? settingsHref : siteHref)
  }
  const openPage = (key: string, nextLocale: Locale) => {
    if (key !== page?.key || nextLocale !== locale) isReady.current = false
    setPageKey(key)
    setLocale(nextLocale)
  }
  const leave = async (event: MouseEvent, to: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    if (await flush()) router.push(to)
  }
  const onTab = (event: MouseEvent, next: Tab, to: string) => {
    if (next === 'inquiries') return void leave(event, to)
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    void go(() => {
      setSection(null)
      openTab(next)
    })
  }

  /** Od jednog praznog mjesta do drugog; upisano nestane s popisa, pa je sljedeće na istom broju. */
  const next = async () => {
    if (!(await flush())) return
    const list = blanks(latest.current!)
    if (list.length === 0) return
    const idOf = ({ target, token }: Blank) => `${target}|${token}`
    const last = blank?.index ?? -1
    const isSame = blank && list[last] && idOf(list[last]) === blank.id
    const index = (blank ? last + (isSame ? 1 : 0) : 0) % list.length
    const item = list[index]
    setBlank({ index, id: idOf(item) })
    if (item.page === 'postavke') {
      setSection(
        cms.settings.find(({ fields }) => fields.some(({ target }) => target === item.target))!.key,
      )
      openTab('settings')
      setFocus(item.target)
      setLocale(defaultLocale)
      return
    }
    const isHere =
      tab === 'page' && page?.key === item.page && locale === defaultLocale && isReady.current
    if (isHere) return show(item)
    wanted.current = item
    openTab('page')
    openPage(item.page, defaultLocale)
  }

  const publishDocs = async (docs: string[]): Promise<string[]> => {
    const { live, draft } = latest.current!
    const failed: string[] = []
    const rank = (doc: string) => COLLECTIONS.indexOf(doc.split('/')[0])
    // prvo ono na što drugi pokazuju; briše se na kraju
    const ordered = [...docs].sort(
      (a, b) =>
        Number(Boolean(draft[a].removed)) - Number(Boolean(draft[b].removed)) || rank(a) - rank(b),
    )
    const done: string[] = []
    for (const doc of ordered) {
      try {
        await (draft[doc].removed ? erase(doc) : publish(doc))
        done.push(doc)
      } catch (reason) {
        failed.push(`${nameOf(latest.current!, doc)}. ${(reason as Error).message}`)
      }
    }
    // dodano pa obrisano prije objave nitko drugi nije ni vidio
    for (const doc of Object.keys(draft)) {
      if (draft[doc].removed && !live[doc] && mine.has(doc)) await erase(doc).catch(() => {})
    }
    changeMine((set) => done.forEach((doc) => set.delete(doc)))
    setUndo([])
    await load()
    if (done.length > 0) post({ type: 'edit-saved' })
    if (failed.length === 0) toast.success('Objavljeno. Promjene su na stranici.')
    return failed
  }

  const openPublish = async () => {
    if (!(await flush())) return
    try {
      await load()
      setOpen({ kind: 'publish' })
    } catch (reason) {
      setError((reason as Error).message)
    }
  }
  const revert = async (list: Change[]) => {
    edit(list)
    if (await flush()) post({ type: 'edit-reload' })
  }
  const restore = async (list: Change[]) => {
    if (list.length === 0) return void toast.info('Stranica je već takva.')
    editWithUndo(list)
    if (!(await flush())) return
    openTab('page')
    toast.success('Starija verzija je vraćena kao skica. Javna je kad je objavite.')
  }

  const pick = ({ doc, path }: { doc: string; path: string }, value: unknown) => {
    editWithUndo([{ locale: defaultLocale, doc, path, value }])
    setOpen(null)
  }

  const active = blank && todo[blank.index]
  const count = todo.length
  const publishLabel =
    own > 0
      ? `Objavi ${own} ${plural(own, 'promjenu', 'promjene', 'promjena')}`
      : changes.length > 0
        ? `Ranije skice (${changes.length})`
        : 'Sve je objavljeno'

  return (
    <div className="cms-app">
      <Bar active={tab} newInquiries={newInquiries} onTab={onTab}>
        <div className="cms-context">
          {tab === 'page' && (
            <select
              aria-label="Stranica koju uređujete"
              value={page?.key}
              onChange={({ target }) => {
                // pročitati odmah: dok se sprema, React izbornik vrati na staru stranicu
                const { value } = target
                void go(() => openPage(value, locale))
              }}
            >
              {pages.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          )}
          <div role="group" aria-label="Jezik teksta" className="cms-languages">
            {locales.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={code === locale}
                onClick={() =>
                  void go(() => {
                    if (page) openPage(page.key, code)
                  })
                }
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="cms-status">
          {!error &&
            (isSaving ? 'Spremam…' : changes.length > 0 ? 'Spremljeno, još nije javno' : '')}
        </p>
        <div className="cms-actions">
          <button
            type="button"
            className="cms-action"
            disabled={undo.length === 0}
            onClick={takeBack}
          >
            Vrati
          </button>
          {count > 0 && (
            <button
              type="button"
              className="cms-action cms-action--ink cms-actions__next"
              onClick={() => void next()}
            >
              Prazna mjesta ({count})
            </button>
          )}
          <button
            type="button"
            className={`cms-action ${own > 0 ? 'cms-action--main' : ''}`}
            disabled={!content || changes.length === 0}
            onClick={() => void openPublish()}
          >
            {publishLabel}
          </button>
        </div>
      </Bar>
      {error && (
        <p role="alert" className="cms-error">
          {content ? 'Nije spremljeno.' : 'Stranica se nije učitala.'} {error}{' '}
          <button type="button" onClick={() => (content ? void flush() : window.location.reload())}>
            Pokušaj ponovno
          </button>
        </p>
      )}
      {tab === 'page' && page && (
        <iframe
          ref={frame}
          key={`${page.key}-${locale}`}
          src={page.src[locale]}
          title="Stranica za uređivanje"
        />
      )}
      {tab === 'settings' && content && (
        <SettingsPanel
          content={content}
          locale={locale}
          section={section}
          focus={focus}
          onSection={setSection}
          onEdit={(change, turn) => {
            remember({
              changes: inverse(latest.current!, [change]),
              turn: `${change.doc}:${change.path}-${turn}`,
            })
            edit([change], SAVE_AFTER_MS)
          }}
          onRestore={(list) => void restore(list)}
          onLeave={(event, to) => void leave(event, to)}
        />
      )}
      {count > 0 && (
        <aside className="cms-guide" aria-label="Prazna mjesta">
          <p>
            <strong>
              {active
                ? `Upišite: ${active.label}`
                : `Još ${count} ${plural(count, 'prazno mjesto', 'prazna mjesta', 'praznih mjesta')}`}
            </strong>
            <span>
              {active
                ? `${blank.index + 1} od ${count} praznih mjesta`
                : 'Vodimo vas od jednog do drugog'}
            </span>
          </p>
          <button type="button" className="cms-action cms-action--ink" onClick={() => void next()}>
            Sljedeće
          </button>
        </aside>
      )}
      {open?.kind === 'publish' && content && (
        <PublishDialog
          content={content}
          changes={changes}
          mine={mine}
          blankCount={count}
          onRevert={(list) => void revert(list)}
          onPublish={publishDocs}
          onClose={() => setOpen(null)}
        />
      )}
      {open?.kind === 'photo' && content && (
        <PhotoDialog
          current={read(content.draft[open.doc], open.path, defaultLocale)}
          onPick={(value) => pick(open, value)}
          onClose={() => setOpen(null)}
        />
      )}
      {open?.kind === 'choose' && content && cms.choices?.[open.path] && (
        <ChoiceDialog
          choice={cms.choices[open.path]}
          options={fieldOf(content, open.doc, open.path)?.options ?? {}}
          current={read(content.draft[open.doc], open.path, defaultLocale)}
          onPick={(value) => pick(open, value)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}
