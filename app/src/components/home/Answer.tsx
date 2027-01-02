'use client'

import { editable } from '@/cms/protocol'
import { editableAnswer } from '@/lib/edit'
import { lowerFirst } from '@/lib/sentences'
import type { Home } from '@/payload-types'
import { ButtonLink } from '../Button'
import { useSentence } from './SentenceContext'

/** Istaknuti pojas: što posjetitelju treba i kako to ide. */
export function Answer({ texts }: { texts: Home['answer'] }) {
  const { current } = useSentence()
  const steps = [
    ['prepare', 'prepareLabel', texts?.prepareLabel, current.prepare],
    ['work', 'workLabel', texts?.workLabel, current.work],
    ['done', 'doneLabel', texts?.doneLabel, current.done],
  ] as const

  return (
    <section aria-live="polite" className="bg-accent text-ink">
      <div
        key={current.key}
        // po ovome pregled u adminu zna koji se odgovor uređuje
        data-answer={current.key}
        className="wrap grid animate-answer gap-x-14 gap-y-10 py-10 md:grid-cols-2 md:py-14 lg:grid-cols-[7fr_5fr]"
      >
        <div className="flex flex-col items-start gap-8">
          <div>
            <h2 className="text-h2">
              <span {...editable('home', 'answer.lead')}>{texts?.lead}</span>{' '}
              <span data-field="title" {...editableAnswer(current, 'title', { shape: 'title' })}>
                {lowerFirst(current.title)}
              </span>
            </h2>
            <p
              data-field="explain"
              className="mt-5 max-w-[32em] text-lead"
              {...editableAnswer(current, 'explain', { lines: true })}
            >
              {current.explain}
            </p>
          </div>
          <ButtonLink href="#upit" tone="ink">
            <span {...editable('home', 'answer.cta')}>{texts?.cta}</span>
          </ButtonLink>
        </div>
        {/* koraci su vezani kao točke na planu */}
        <dl className="grid content-start">
          {steps.map(([field, labelField, label, text]) => (
            <div
              key={field}
              className="relative pb-6 pl-9 before:absolute before:top-1.5 before:left-0 before:size-4.5 before:rounded-full before:border-[2.5px] before:border-ink not-last:after:absolute not-last:after:top-6 not-last:after:-bottom-1.5 not-last:after:left-2 not-last:after:w-0.5 not-last:after:bg-ink last:pb-0"
            >
              <dt className="text-lead font-semibold" {...editable('home', `answer.${labelField}`)}>
                {label}
              </dt>
              <dd data-field={field} {...editableAnswer(current, field, { lines: true })}>
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
