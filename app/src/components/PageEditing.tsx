'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { readEditable, shownText, type EditorMessage, type PageMessage } from '@/lib/edit'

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

/** Tekst u kojem se upravo piše; njega nitko drugi ne smije prepisati. */
const writingIn = (): HTMLElement | null =>
  document.hasFocus() ? (document.activeElement?.closest<HTMLElement>(SELECTOR) ?? null) : null

/**
 * Pisanje izravno po stranici (ekran admin/PageEditor je oko ovog okvira i sprema). React ne zna za upisano, pa se
 * upisani tekst pamti ovdje i vraća kad god React ponovno nacrta isto polje.
 */
export function PageEditing() {
  const router = useRouter()

  useEffect(() => {
    const typed = new Map<string, string>()
    let outdated = false
    let turn = 0
    let before = ''

    const sync = () => {
      const active = writingIn()
      for (const element of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        makeEditable(element)
        const value = typed.get(element.dataset.edit!)
        // prazno se ne vraća: prazan prijevod na stranici pada na hrvatski
        if (!value || element === active) continue
        const shown = shownText(element, value)
        if (element.textContent !== shown) element.textContent = shown
      }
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
      before = readEditable(element)
    }
    const onInput = ({ target }: Event) => {
      const element = (target as Element).closest<HTMLElement>(SELECTOR)
      if (!element) return
      const value = readEditable(element)
      // preglednik u praznom polju ostavi <br>, pa se ne bi vidio nagovještaj
      if (!value && !element.textContent) element.replaceChildren()
      typed.set(element.dataset.edit!, value)
      send({ type: 'edit-text', target: element.dataset.edit!, value, before, turn })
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
    addEventListener('keydown', onKeyDown, capture)
    addEventListener('keyup', onKeyUp, capture)
    addEventListener('dragstart', block, capture)
    addEventListener('drop', block, capture)
    addEventListener('submit', onSubmit, capture)
    addEventListener('message', onMessage, { signal: listeners.signal })
    send({ type: 'edit-ready' })
    return () => {
      observer.disconnect()
      listeners.abort()
    }
  }, [router])

  return (
    <style>{`
      [data-edit] { cursor: text; white-space: pre-wrap; outline: 1.5px dashed color-mix(in srgb, currentColor 50%, transparent); outline-offset: 3px; }
      [data-edit]:hover { outline: 2px solid currentColor; }
      [data-edit]:focus, [data-edit]:focus-visible { outline: 3px solid currentColor; box-shadow: none; }
      [data-edit].bg-accent { outline-offset: -5px; }
      [aria-pressed="false"] [data-edit] { cursor: pointer; outline: none; }
      [data-edit]:empty { display: inline-block; min-width: 6em; }
      [data-edit]:empty::before { content: 'Upišite tekst'; opacity: .6; }
    `}</style>
  )
}
