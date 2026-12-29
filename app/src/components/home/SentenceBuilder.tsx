'use client'

import type { Home, Subject } from '@/payload-types'
import { useSentence } from './SentenceContext'

type ChoiceProps = { label: string; pressed: boolean; onPick: () => void }

const Choice = ({ label, pressed, onPick }: ChoiceProps) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onPick}
    className="min-h-12 cursor-pointer rounded-chip bg-chip px-5 py-2 text-left font-semibold transition-colors hover:bg-chip-hover aria-pressed:bg-ink aria-pressed:text-on-ink"
  >
    {label}
  </button>
)

type GroupProps = { label?: string | null; id: string; children: React.ReactNode }

const Choices = ({ label, id, children }: GroupProps) => (
  <div role="group" aria-labelledby={id}>
    <p id={id} className="mb-2.5 font-semibold">
      {label}
    </p>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)

/** Prvi ekran: velika rečenica i gumbi kojima se slaže. */
export function SentenceBuilder({ texts, subjects }: { texts: Home['hero']; subjects: Subject[] }) {
  const { sentences, current, picked, pick } = useSentence()
  const firstOf = (id: number) => sentences.find((s) => s.subjectId === id)

  return (
    <section className="wrap pt-[clamp(28px,4.4vw,64px)] pb-[clamp(28px,3vw,44px)]">
      <p className="mb-4.5 text-lead font-semibold">
        {texts?.intro} {picked ? texts?.hintAfter : texts?.hintBefore}
      </p>
      {/* visina za dva retka: gumbi ispod ne skaču kad se rečenica promijeni */}
      <h1
        id="recenica"
        tabIndex={-1}
        className="min-h-[2.2em] text-display leading-[1.1] font-bold tracking-[-0.055em] outline-none [box-shadow:none] [font-stretch:108%]"
      >
        {current.start}{' '}
        <span className="rounded-[0.16em] bg-ink box-decoration-clone px-[0.14em] pb-[0.02em] text-on-ink">
          {current.word}
        </span>
        {current.ending}.
      </h1>
      <div className="mt-[clamp(28px,3.6vw,52px)] grid gap-x-14 gap-y-5.5 lg:grid-cols-[auto_1fr]">
        <Choices id="sto-imate" label={texts?.subjectLabel}>
          {subjects.map((subject) => {
            const first = firstOf(subject.id)
            return (
              first && (
                <Choice
                  key={subject.id}
                  label={subject.label ?? ''}
                  pressed={picked && current.subjectId === subject.id}
                  onPick={() => pick(first.key)}
                />
              )
            )
          })}
        </Choices>
        <Choices id="u-cemu-je-stvar" label={texts?.situationLabel}>
          {sentences
            .filter((s) => s.subjectId === current.subjectId)
            .map((s) => (
              <Choice
                key={s.key}
                label={s.button}
                pressed={picked && s.key === current.key}
                onPick={() => pick(s.key)}
              />
            ))}
        </Choices>
      </div>
    </section>
  )
}
