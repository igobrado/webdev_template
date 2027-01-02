'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'

import { locales, type Locale } from '@/i18n/config'
import type { EditorMessage, PageMessage } from '@/lib/edit'
import { hasDraft, saveChanges, type Change } from './page-drafts'
import { PublishDialog, type PublishProps } from './PublishDialog'

export type EditorPage = {
  key: string
  label: string
  /** adresa stranice za pisanje, po jeziku */
  src: Record<Locale, string>
  /** obrazac sa slikama i tekstovima koji se na stranici ne vide */
  form: string
}

const SAVE_AFTER_MS = 600

const STATUS = {
  idle: 'Kliknite tekst i pišite',
  saving: 'Spremam…',
  saved: 'Spremljeno kao skica',
  // izmjena bez skice: spremit će se tek objavom
  held: 'Čeka objavu',
}

type Undo = Omit<Change, 'value'> & { before: string; turn: number }

const keyOf = ({ locale, doc, path }: Omit<Change, 'value'>) => `${locale}|${doc}|${path}`

/** Izmjene po dokumentu i jeziku; svaka skupina je jedan zahtjev. */
function grouped(changes: Iterable<Change>): Change[][] {
  const groups = new Map<string, Change[]>()
  for (const change of changes) {
    const key = `${change.locale}|${change.doc}`
    groups.set(key, [...(groups.get(key) ?? []), change])
  }
  return [...groups.values()]
}

/** Stranica preko cijelog ekrana na kojoj se piše izravno. Izmjene se same spremaju kao skica. */
export function PageEditor({ pages, initial }: { pages: EditorPage[]; initial: string }) {
  const [pageKey, setPageKey] = useState(initial)
  const [locale, setLocale] = useState<Locale>('hr')
  const [state, setState] = useState<keyof typeof STATUS>('idle')
  const [error, setError] = useState<string | null>(null)
  const [undo, setUndo] = useState<Undo[]>([])
  const [publishing, setPublishing] = useState<Pick<PublishProps, 'held' | 'touched'> | null>(null)
  const router = useRouter()
  const page = pages.find((p) => p.key === pageKey) ?? pages[0]

  const frame = useRef<HTMLIFrameElement>(null)
  /** čeka spremanje u skicu */
  const pending = useRef(new Map<string, Change>())
  /** nema skicu, pa čeka objavu */
  const held = useRef(new Map<string, Change>())
  const touched = useRef(new Set<string>())
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const post = (message: EditorMessage) =>
    frame.current?.contentWindow?.postMessage(message, location.origin)

  const flush = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current)
    // jedno po jedno: dva istodobna spremanja istog dokumenta poništila bi jedno drugo
    const run = queue.current.then(async () => {
      if (pending.current.size === 0) return true
      const batch = grouped(pending.current.values())
      pending.current.clear()
      setState('saving')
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
      setState(failed.length > 0 ? 'idle' : held.current.size > 0 ? 'held' : 'saved')
      if (failed.length === 0) post({ type: 'edit-saved' })
      return failed.length === 0
    })
    queue.current = run
    return run
  }, [])

  const change = useCallback(
    (next: Change) => {
      touched.current.add(next.doc)
      if (!hasDraft(next.doc)) {
        held.current.set(keyOf(next), next)
        setState((current) => (current === 'saving' ? current : 'held'))
        return
      }
      pending.current.set(keyOf(next), next)
      setState('saving')
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, SAVE_AFTER_MS)
    },
    [flush],
  )

  useEffect(() => {
    const onMessage = ({ origin, source, data }: MessageEvent<PageMessage>) => {
      if (origin !== location.origin || source !== frame.current?.contentWindow) return
      if (data?.type === 'edit-ready') {
        for (const { locale: own, doc, path, value } of held.current.values())
          if (own === locale) post({ type: 'edit-set', target: `${doc}:${path}`, value })
      }
      if (data?.type !== 'edit-text') return
      const [doc, path] = data.target.split(':')
      const { value, before, turn } = data
      change({ locale, doc, path, value })
      setUndo((list) =>
        list.at(-1)?.turn === turn ? list : [...list, { locale, doc, path, before, turn }],
      )
    }
    const onLeave = (event: BeforeUnloadEvent) => {
      if (pending.current.size === 0 && held.current.size === 0) return
      void flush()
      event.preventDefault()
    }
    addEventListener('message', onMessage)
    addEventListener('beforeunload', onLeave)
    return () => {
      removeEventListener('message', onMessage)
      removeEventListener('beforeunload', onLeave)
    }
  }, [locale, change, flush])

  /** Druga stranica ili jezik tek kad je upisano spremljeno. */
  const go = async (run: () => void) => {
    if (!(await flush())) return
    setUndo([])
    run()
  }
  const leave = async (event: MouseEvent, to: string) => {
    event.preventDefault()
    if (!(await flush())) return
    const question = 'Gumbi „Što imate?” mijenjaju se tek objavom. Otići bez te izmjene?'
    if (held.current.size === 0 || confirm(question)) router.push(to)
  }
  const takeBack = () => {
    const last = undo.at(-1)
    if (!last) return
    const { before: value, locale: own, doc, path } = last
    setUndo(undo.slice(0, -1))
    change({ locale: own, doc, path, value })
    post({ type: 'edit-set', target: `${doc}:${path}`, value })
  }

  return (
    <div className="gi-write">
      <header className="gi-write__bar">
        <Link
          href="/admin"
          className="gi-write__button"
          onClick={(event) => void leave(event, '/admin')}
        >
          Natrag
        </Link>
        <select
          aria-label="Stranica"
          value={page.key}
          onChange={({ target }) => void go(() => setPageKey(target.value))}
        >
          {pages.map(({ key, label }) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <div role="group" aria-label="Jezik teksta" className="gi-write__languages">
          {locales.map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={code === locale}
              onClick={() => void go(() => setLocale(code))}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <p role="status" className="gi-write__status">
          {!error && STATUS[state]}
        </p>
        <Link
          href={page.form}
          className="gi-write__button"
          onClick={(event) => void leave(event, page.form)}
        >
          Slike i ostalo
        </Link>
        <button
          type="button"
          className="gi-write__button"
          disabled={undo.length === 0}
          onClick={takeBack}
        >
          Vrati
        </button>
        <button
          type="button"
          className="gi-write__button gi-write__button--main"
          onClick={async () => {
            if (await flush()) setPublishing({ held: held.current, touched: touched.current })
          }}
        >
          Objavi
        </button>
      </header>
      {error && (
        <p role="alert" className="gi-write__error">
          Nije spremljeno. {error}{' '}
          <button type="button" onClick={() => void flush()}>
            Pokušaj ponovno
          </button>
        </p>
      )}
      <iframe
        ref={frame}
        key={`${page.key}-${locale}`}
        src={page.src[locale]}
        title="Stranica za pisanje"
      />
      {publishing && (
        <PublishDialog
          {...publishing}
          onClose={() => setPublishing(null)}
          onPublished={() => {
            setState('idle')
            setUndo([])
            post({ type: 'edit-saved' })
          }}
        />
      )}
    </div>
  )
}
