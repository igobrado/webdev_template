import type { UIFieldServerProps } from 'payload'

import { isKept } from '@/fields/removed'
import { defaultLocale, isLocale } from '@/i18n/config'
import { buildSentences, sentenceText } from '@/lib/sentences'
import { AnswerButton } from './AnswerButton'

/** Popis svih odgovora na kartici "Odgovor"; klik otvara tekst za uređivanje. */
export async function AnswerList({ req }: UIFieldServerProps) {
  const locale = isLocale(req.locale ?? undefined) ? (req.locale as 'hr' | 'en') : defaultLocale
  const access = { user: req.user, overrideAccess: false, depth: 0, locale } as const
  const list = { pagination: false, sort: '_order', ...access } as const
  const [home, subjects, services] = await Promise.all([
    req.payload.findGlobal({ slug: 'home', draft: true, ...access }),
    req.payload.find({ collection: 'subjects', draft: true, ...list }),
    req.payload.find({ collection: 'services', draft: true, ...list }),
  ])
  const sentences = buildSentences({
    home,
    subjects: subjects.docs,
    services: services.docs.filter(isKept),
  })
  const other = sentences.find((s) => s.isOther)

  return (
    <div className="field-type gi-answers">
      <h3>Tekstovi odgovora</h3>
      <p>
        Svaka rečenica ima svoj odgovor. Odaberite je ovdje ili kliknite tekst u istaknutom pojasu u
        pregledu.
      </p>
      <ul>
        {sentences
          .filter((s) => !s.isOther)
          .map((s) => (
            <li key={s.key}>
              <AnswerButton answerKey={s.key} sentence={sentenceText(s)} title={s.title} />
            </li>
          ))}
        {other && (
          <li>
            <AnswerButton answerKey={other.key} sentence={other.button} title={other.title} />
          </li>
        )}
      </ul>
    </div>
  )
}
