'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  BLANK,
  readEditable,
  shownText,
  type EditorMessage,
  type PageMessage,
  type Shapes,
} from '../protocol'

const SELECTOR = '[data-edit]'

const send = (message: PageMessage) => parent.postMessage(message, location.origin)

function makeEditable(element: HTMLElement) {
  if (element.isContentEditable) return
  try {
    element.contentEditable = 'plaintext-only'
  } catch {
    // stariji Firefox
    element.contentEditable = 'true'
  }
}

/** Klik u gumbu ili poveznici preglednik ne pretvara u pokazivač, pa ga postavljamo sami. */
function focusAt(element: HTMLElement, { clientX, clientY }: MouseEvent) {
  element.focus()
  const range = document.caretRangeFromPoint?.(clientX, clientY) ?? document.createRange()
  if (!element.contains(range.startContainer)) {
    range.selectNodeContents(element)
    range.collapse(false)
  }
  getSelection()?.removeAllRanges()
  getSelection()?.addRange(range)
}

/** Tekstovni dijelovi praznih mjesta („[IME]”) u jednom tekstu. */
function blanksIn(element: HTMLElement): { range: Range; text: string }[] {
  const found: { range: Range; text: string }[] = []
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    for (const match of (node.nodeValue ?? '').matchAll(BLANK)) {
      const range = document.createRange()
      range.setStart(node, match.index)
      range.setEnd(node, match.index + match[0].length)
      found.push({ range, text: match[0] })
    }
  }
  return found
}

/** Bojom ih ističe preglednik, bez dodanih elemenata koji bi smetali Reactu i pisanju. */
function highlightBlanks() {
  if (!('highlights' in CSS)) return
  const ranges = [...document.querySelectorAll<HTMLElement>(SELECTOR)].flatMap((element) =>
    blanksIn(element).map(({ range }) => range),
  )
  CSS.highlights.set('blank', new Highlight(...ranges))
}

function select(range: Range) {
  getSelection()?.removeAllRanges()
  getSelection()?.addRange(range)
}

const GOTO_RETRY_MS = 150
const GOTO_GIVE_UP_MS = 6000

/** Tekst u kojem se upravo piše; njega nitko drugi ne smije prepisati. */
const writingIn = (): HTMLElement | null =>
  document.hasFocus() ? (document.activeElement?.closest<HTMLElement>(SELECTOR) ?? null) : null

/**
 * Pisanje izravno po stranici (ekran admin/PageEditor.tsx je oko ovog okvira i sprema). React ne zna za upisano, pa se
 * upisani tekst pamti ovdje i vraća kad god React ponovno nacrta isto polje.
 */
export function PageEditing(props: { shapes?: Shapes }) {
  const router = useRouter()
  // samo prvi objekt: novi bi pri svakom crtanju ponovno pokrenuo efekt i zaboravio upisano
  const [shapes] = useState(props.shapes)

  useEffect(() => {
    const typed = new Map<string, string>()
    let outdated = false
    let turn = 0
    let before = ''
    let searching: ReturnType<typeof setTimeout>

    const sync = () => {
      const active = writingIn()
      for (const element of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        makeEditable(element)
        const value = typed.get(element.dataset.edit!)
        // prazno se ne vraća: prazan prijevod na stranici pada na hrvatski
        if (!value || element === active) continue
        const shown = shownText(element, value, shapes)
        if (element.textContent !== shown) element.textContent = shown
      }
      highlightBlanks()
    }
    // tekstovi složeni od više polja (naslov upita, gumbi) osvježe se kad se ne piše
    const refresh = () => {
      if (!outdated || writingIn()) return
      outdated = false
      router.refresh()
    }

    const onFocusIn = ({ target }: FocusEvent) => {
      const element = (target as Element).closest<HTMLElement>(SELECTOR)
      if (!element) return
      turn += 1
      before = readEditable(element, shapes)
    }
    const onInput = ({ target }: Event) => {
      const element = (target as Element).closest<HTMLElement>(SELECTOR)
      if (!element) return
      const value = readEditable(element, shapes)
      // preglednik u praznom polju ostavi <br>, pa se ne bi vidio nagovještaj
      if (!value && !element.textContent) element.replaceChildren()
      typed.set(element.dataset.edit!, value)
      send({ type: 'edit-text', target: element.dataset.edit!, value, before, turn })
      highlightBlanks()
    }
    const onFocusOut = () =>
      setTimeout(() => {
        sync()
        refresh()
      })

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element
      const control = target.closest('a, button, label')
      // neodabrani gumb najprije bira rečenicu; tek odabranom se mijenja tekst
      if (!control || control.getAttribute('aria-pressed') === 'false') return
      const element =
        target.closest<HTMLElement>(SELECTOR) ?? control.querySelector<HTMLElement>(SELECTOR)
      // poveznica na istoj stranici (rečenica u popisu usluga) radi kao i posjetitelju
      const leaves = control instanceof HTMLAnchorElement && control.pathname !== location.pathname
      if (!element && !leaves) return
      event.preventDefault()
      event.stopPropagation()
      if (element && element !== writingIn()) focusAt(element, event)
    }
    // klik u prazno mjesto označi ga cijelog, pa se odmah piše preko njega
    const onMouseUp = ({ target }: MouseEvent) => {
      const element = (target as Element).closest<HTMLElement>(SELECTOR)
      if (!element) return
      setTimeout(() => {
        const selection = getSelection()
        if (!selection?.isCollapsed || !selection.anchorNode) return
        const { anchorNode, anchorOffset } = selection
        const blank = blanksIn(element).find(({ range }) =>
          range.isPointInRange(anchorNode, anchorOffset),
        )
        if (blank) select(blank.range)
      })
    }
    /** Nova stavka stigne tek nakon osvježavanja, pa se traži dok se ne pojavi. */
    const goTo = (target: string, blank: string | undefined, started = Date.now()) => {
      clearTimeout(searching)
      const wanted = CSS.escape(target)
      const element = [
        ...document.querySelectorAll<HTMLElement>(
          `[data-edit="${wanted}"], [data-photo="${wanted}"]`,
        ),
      ].find((el) => el.getClientRects().length > 0)
      if (!element) {
        if (Date.now() - started > GOTO_GIVE_UP_MS) send({ type: 'edit-missing', target })
        else searching = setTimeout(() => goTo(target, blank, started), GOTO_RETRY_MS)
        return
      }
      element.scrollIntoView({ block: 'center', behavior: 'instant' })
      window.focus()
      element.focus({ preventScroll: true })
      if (!element.matches(SELECTOR)) return
      const range = document.createRange()
      range.selectNodeContents(element)
      select(blanksIn(element).find(({ text }) => text === blank)?.range ?? range)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const element = (event.target as Element).closest<HTMLElement>(SELECTOR)
      if (!element || event.isComposing) return
      const isDone = event.key === 'Enter' && !element.hasAttribute('data-edit-lines')
      if (isDone || event.key === 'Escape') {
        event.preventDefault()
        element.blur()
      } else if (event.key === ' ' && element.closest('button')) {
        // razmaknica bi pritisnula gumb
        event.preventDefault()
        document.execCommand('insertText', false, ' ')
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === ' ' && (event.target as Element).closest('button')) event.preventDefault()
    }
    const block = (event: Event) => event.preventDefault()
    const onSubmit = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    const onMessage = ({ origin, source, data }: MessageEvent<EditorMessage>) => {
      if (origin !== location.origin || source !== parent) return
      if (data?.type === 'edit-set') {
        typed.set(data.target, data.value)
        sync()
      } else if (data?.type === 'edit-saved') {
        outdated = true
        refresh()
      } else if (data?.type === 'edit-reload') {
        location.reload()
      } else if (data?.type === 'edit-goto') {
        goTo(data.target, data.blank)
      }
    }

    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { childList: true, characterData: true, subtree: true })
    const listeners = new AbortController()
    const capture = { capture: true, signal: listeners.signal }
    addEventListener('focusin', onFocusIn, capture)
    addEventListener('focusout', onFocusOut, capture)
    addEventListener('input', onInput, capture)
    addEventListener('click', onClick, capture)
    addEventListener('mouseup', onMouseUp, capture)
    addEventListener('keydown', onKeyDown, capture)
    addEventListener('keyup', onKeyUp, capture)
    addEventListener('dragstart', block, capture)
    addEventListener('drop', block, capture)
    addEventListener('submit', onSubmit, capture)
    addEventListener('message', onMessage, { signal: listeners.signal })
    send({ type: 'edit-ready' })
    return () => {
      clearTimeout(searching)
      observer.disconnect()
      listeners.abort()
    }
  }, [router, shapes])

  return (
    <style>{`
      [data-edit] { cursor: text; white-space: pre-wrap; outline-offset: 3px; border-radius: 2px; }
      [data-edit]:hover { outline: 2px solid currentColor; }
      [data-edit]:focus, [data-edit]:focus-visible { outline: 3px solid currentColor; box-shadow: none; }
      [data-edit].bg-accent { outline-offset: -5px; }
      [aria-pressed="false"] [data-edit] { cursor: pointer; outline: none; }
      ::highlight(blank) { background-color: color-mix(in srgb, #8fae9a 45%, transparent); text-decoration: underline dashed 2px; text-underline-offset: 5px; }
      [data-edit]:empty { display: inline-block; min-width: 6em; }
      [data-edit]:empty::before { content: 'Upišite tekst'; opacity: .6; }
    `}</style>
  )
}
