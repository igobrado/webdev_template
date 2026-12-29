'use client'

import { SERVICE_PARAM } from '@/lib/preview'
import { sentenceText } from '@/lib/sentences'
import { useSentence } from './SentenceContext'

/** Popis svih usluga; klik složi rečenicu na vrhu. Bez JavaScripta isto radi poveznica. */
export function ServiceList({ heading }: { heading?: string | null }) {
  const { sentences, pick } = useSentence()

  return (
    <section id="usluge" className="bg-surface">
      <div className="wrap py-section">
        <h2 className="mb-9 max-w-[12em] text-h2">{heading}</h2>
        <ul className="grid gap-x-14 md:grid-cols-2">
          {sentences
            .filter((s) => !s.isOther)
            .map((s) => (
              <li key={s.key} className="border-t border-line">
                <a
                  href={`?${SERVICE_PARAM}=${s.key}#vrh`}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey) return
                    event.preventDefault()
                    pick(s.key)
                    document.getElementById('vrh')?.scrollIntoView()
                    document.getElementById('recenica')?.focus({ preventScroll: true })
                  }}
                  className="group block pt-4 pb-4.5"
                >
                  <span className="block text-h3 leading-[1.3] font-semibold tracking-[-0.02em] underline-offset-4 group-hover:underline">
                    {sentenceText(s)}
                  </span>
                  <span className="text-muted">{s.title}</span>
                </a>
              </li>
            ))}
        </ul>
      </div>
    </section>
  )
}
