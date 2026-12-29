'use client'

import { useField } from '@payloadcms/ui'

import type { Locale } from '@/i18n/config'
import { buttonFromEnding, JOINERS, splitEnding } from '@/lib/ending'

type Props = {
  path: string
  locale: Locale
  start: string
  subjects: { id: number; word: string }[]
}

/** Rečenica se popunjava onako kako piše na stranici: „Imam [kuću] [, a] [nema je u katastru].” */
export function SentenceInput({ path, locale, start, subjects }: Props) {
  // u "Nešto drugo" (path other.ending) početak je bilo koji, pa se ne bira
  const hasSubject = path === 'ending'
  const ending = useField<string>({ path })
  const subject = useField<number | null>({ path: 'subject' })
  const { joiner, situation } = splitEnding(ending.value)
  const joiners = JOINERS[locale]
  const current = joiner || joiners[0].value
  const button = buttonFromEnding(ending.value)

  return (
    <div className="field-type gi-sentence">
      <div className="gi-sentence__line">
        <span>{start}</span>
        {hasSubject ? (
          <select
            aria-label="Što posjetitelj ima"
            value={subject.value ?? ''}
            onChange={(event) => subject.setValue(Number(event.target.value) || null)}
            className="gi-sentence__subject"
          >
            <option value="">odaberite</option>
            {subjects.map(({ id, word }) => (
              <option key={id} value={id}>
                {word}
              </option>
            ))}
          </select>
        ) : (
          <span className="gi-sentence__subject">{subjects[0]?.word ?? '…'}</span>
        )}
        <select
          aria-label="Veznik"
          value={current}
          onChange={(event) => ending.setValue(event.target.value + situation)}
        >
          {joiners.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <input
        id={`field-${path.replace(/\./g, '__')}`}
        type="text"
        aria-label="U čemu je stvar"
        placeholder={
          locale === 'hr' ? 'ne znam gdje mu je međa' : 'I don’t know where the boundary is'
        }
        value={situation}
        onChange={(event) =>
          ending.setValue(event.target.value ? current + event.target.value : '')
        }
      />
      {(ending.showError || (hasSubject && subject.showError)) && (
        <p role="alert" className="gi-sentence__error">
          {hasSubject && subject.showError
            ? 'Odaberite što posjetitelj ima.'
            : 'Upišite u čemu je stvar.'}
        </p>
      )}
      {hasSubject && button && (
        <p className="gi-sentence__button">
          Gumb na stranici: <strong>{button}</strong>
        </p>
      )}
    </div>
  )
}
