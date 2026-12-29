'use client'

import { lowerFirst } from '@/lib/sentences'
import type { Home } from '@/payload-types'
import { ButtonLink } from '../Button'
import { useSentence } from './SentenceContext'

/** Crna ploča: što posjetitelju treba i kako to ide. */
export function Answer({ texts }: { texts: Home['answer'] }) {
  const { current } = useSentence()
  const steps = [
    ['prepare', texts?.prepareLabel, current.prepare],
    ['work', texts?.workLabel, current.work],
    ['done', texts?.doneLabel, current.done],
  ]

  return (
    <section
      aria-live="polite"
      className="mx-auto w-full max-w-[1360px] px-[clamp(8px,1.4vw,20px)] pb-[clamp(8px,1.4vw,20px)]"
    >
      <div className="rounded-panel bg-ink px-[clamp(20px,2.8vw,40px)] py-[clamp(28px,3.6vw,52px)] text-on-ink">
        <div
          key={current.key}
          // po ovome pregled u adminu zna koji se odgovor uređuje
          data-answer={current.key}
          className="grid animate-answer gap-x-18 gap-y-9 md:grid-cols-2"
        >
          <div className="flex flex-col items-start justify-between gap-7">
            <div>
              <h2 className="text-h2">
                <span className="text-page">{texts?.lead}</span>{' '}
                <span data-field="title">{lowerFirst(current.title)}</span>
              </h2>
              <p data-field="explain" className="mt-4.5 max-w-[32em] text-lead">
                {current.explain}
              </p>
            </div>
            <ButtonLink href="#upit" tone="page">
              {texts?.cta}
            </ButtonLink>
          </div>
          <dl className="grid content-start gap-6.5">
            {steps.map(([field, label, text]) => (
              <div key={field}>
                <dt className="text-lead font-semibold text-page">{label}</dt>
                <dd data-field={field} className="mt-1">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
