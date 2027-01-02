'use client'

import { useEffect, useState } from 'react'

import {
  PREVIEW_FIELD_EVENT,
  type EditAnswerMessage,
  type PreviewFieldMessage,
} from '@/lib/preview'

const RETRY_MS = 200
const GIVE_UP_MS = 3000

/** Dio stranice kojem polje pripada, da se isti tekst ne pronađe na krivom mjestu. */
const AREAS: Record<string, string> = {
  hero: '#vrh',
  answer: '#vrh',
  other: '#vrh',
  services: '#usluge',
  person: '#tko',
  testimonials: '#iskustva',
  quote: '#iskustva',
  author: '#iskustva',
  detail: '#iskustva',
  inquiry: '#upit',
  nav: 'header',
  footer: 'footer',
}

const normalize = (text: string | null): string =>
  (text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()

/** Najmanji vidljivi element koji sadrži tekst. */
function findText(root: Element | null, text: string): HTMLElement | undefined {
  return [...(root?.querySelectorAll<HTMLElement>('*') ?? [])]
    .filter((el) => el.getClientRects().length > 0 && normalize(el.textContent).includes(text))
    .sort((a, b) => normalize(a.textContent).length - normalize(b.textContent).length)[0]
}

/** Koliko se okvira stvarno vidi: u adminu mu donji dio zna biti ispod ruba ekrana. */
function visibleHeight(): number {
  const frame = window.frameElement
  return frame
    ? Math.min(innerHeight, parent.innerHeight - frame.getBoundingClientRect().top)
    : innerHeight
}

function show(element: HTMLElement, flash: boolean) {
  const { top, bottom, height } = element.getBoundingClientRect()
  const visible = visibleHeight()
  if (top < 80 || bottom > visible - 80) {
    // ne scrollIntoView: iz okvira bi pomaknuo i formu u adminu
    // instant: osvježavanje skice prekine glatki pomak na pola puta
    scrollTo({
      top: scrollY + top - Math.max(80, (visible - height) / 2),
      behavior: 'instant',
    })
  }
  if (flash) {
    element.animate(
      [
        { outline: '4px solid #f0359a', outlineOffset: '6px' },
        { outline: '4px solid #f0359a', outlineOffset: '6px', offset: 0.7 },
        { outline: '4px solid transparent', outlineOffset: '6px' },
      ],
      1800,
    )
  }
}

/** U pregledu uživo prati polje koje se uređuje u adminu; tekst koji se trenutačno ne vidi ispiše na dnu. */
export function PreviewTarget() {
  const [hidden, setHidden] = useState<string | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let lastPath: string | null = null

    const follow = ({ origin, data }: MessageEvent<PreviewFieldMessage>) => {
      if (origin !== location.origin || data?.type !== 'cms-field') return
      clearTimeout(timer)
      const text = normalize(data.value)
      if (!text) return
      dispatchEvent(new CustomEvent(PREVIEW_FIELD_EVENT, { detail: data.path }))

      const started = Date.now()
      const area = AREAS[data.path.split('__')[0]]
      // skica stiže sa servera malo nakon tipkanja, pa se traži dok se tekst ne pojavi
      const search = () => {
        const element =
          (area && findText(document.querySelector(area), text)) || findText(document.body, text)
        if (element) {
          setHidden(null)
          show(element, data.path !== lastPath)
          lastPath = data.path
          // osvježena stranica može promijeniti visinu, pa se položaj provjeri još jednom
          timer = setTimeout(() => element.isConnected && show(element, false), 800)
        } else if (Date.now() - started < GIVE_UP_MS) {
          timer = setTimeout(search, RETRY_MS)
        } else {
          setHidden(data.value)
        }
      }
      timer = setTimeout(search, 50)
    }

    // klik na tekst odgovora otvara ga za uređivanje u adminu
    const edit = ({ target }: MouseEvent) => {
      const text = (target as Element).closest<HTMLElement>('[data-answer] [data-field]')
      const key = text?.closest<HTMLElement>('[data-answer]')?.dataset.answer
      if (!text || !key) return
      const message: EditAnswerMessage = { type: 'cms-edit-answer', key, field: text.dataset.field }
      parent.postMessage(message, location.origin)
    }

    // prostor da se i podnožje može podići u vidljivi dio okvira
    document.body.style.paddingBottom = '50vh'
    addEventListener('message', follow)
    addEventListener('click', edit)
    return () => {
      clearTimeout(timer)
      removeEventListener('message', follow)
      removeEventListener('click', edit)
    }
  }, [])

  return (
    <>
      <style>{`
        [data-answer] [data-field] { cursor: pointer; }
        [data-answer] [data-field]:hover { outline: 2px dashed currentColor; outline-offset: 6px; }
      `}</style>
      {hidden && (
        <div className="fixed inset-x-3 bottom-3 z-50 rounded-photo bg-surface p-5 text-ink text-note shadow-xl ring-3 ring-ink">
          <p className="text-muted">Ovaj tekst se vidi samo u posebnoj situaciji:</p>
          <p className="mt-1 text-lead font-semibold">{hidden}</p>
        </div>
      )}
    </>
  )
}
