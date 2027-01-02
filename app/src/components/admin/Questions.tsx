import { Gutter, SetStepNav } from '@payloadcms/ui'
import Link from 'next/link'
import type { ListViewServerProps } from 'payload'

import { isKept } from '@/fields/removed'
import { defaultLocale, isLocale } from '@/i18n/config'
import { buildSentences, sentenceText } from '@/lib/sentences'
import { HomeTabLink } from './HomeTabLink'
import { servicesHref, subjectsHref } from './links'
import { MoveButtons, type Movable } from './MoveButtons'

// redoslijed kartica u globals/Home.ts
const HERO_TAB = 0
const OTHER_TAB = 2

/** Pitanja i odgovori na jednom mjestu, složeni kao na stranici. Zamjenjuje Payloadovu tablicu usluga. */
export async function Questions({ payload, user, locale }: ListViewServerProps) {
  const code = isLocale(locale?.code) ? locale.code : defaultLocale
  const access = { user, overrideAccess: false, depth: 0, locale: code } as const
  const list = { pagination: false, sort: '_order', ...access } as const
  const [home, subjects, services] = await Promise.all([
    payload.findGlobal({ slug: 'home', draft: true, ...access }),
    payload.find({ collection: 'subjects', draft: true, ...list }),
    payload.find({ collection: 'services', draft: true, ...list }),
  ])
  const kept = services.docs.filter(isKept)
  const sentences = buildSentences({ home, subjects: subjects.docs, services: kept })
  const byId = new Map(kept.map((doc) => [String(doc.id), doc]))
  const known = new Set(sentences.map((s) => s.key))
  const unfinished = kept.filter((doc) => !known.has(String(doc.id)))
  const movable = (doc?: { id: number; _order?: string | null }): Movable | undefined =>
    doc && { id: doc.id, key: doc._order }

  return (
    <Gutter className="gi-dash">
      <SetStepNav nav={[{ label: 'Pitanja i odgovori' }]} />
      <header className="gi-dash__head">
        <h1>Pitanja i odgovori</h1>
        <Link href={`${subjectsHref}/create`} className="gi-button">
          Novi izbor
        </Link>
      </header>
      <p className="gi-questions__intro">
        Posjetitelj prvo odabere <strong>{home.hero?.subjectLabel}</strong>, zatim{' '}
        <strong>{home.hero?.situationLabel}</strong> i dobije odgovor. Kliknite rečenicu da
        promijenite nju ili odgovor.{' '}
        <HomeTabLink tab={HERO_TAB}>Promijenite ova dva pitanja</HomeTabLink>
      </p>

      <div className="gi-questions">
        {subjects.docs.map((subject, index) => {
          const own = sentences.filter((s) => s.subjectId === subject.id && !s.isOther)
          return (
            <section key={subject.id} className="gi-question">
              <header>
                <h2>
                  {home.hero?.start} <mark>{subject.word}</mark> …
                </h2>
                <Link href={`${subjectsHref}/${subject.id}`}>Promijeni riječ i gumb</Link>
                <MoveButtons
                  collection="subjects"
                  name={subject.label ?? ''}
                  item={{ id: subject.id, key: subject._order }}
                  previous={movable(subjects.docs[index - 1])}
                  next={movable(subjects.docs[index + 1])}
                />
              </header>
              <ul>
                {own.map((sentence, i) => {
                  const doc = byId.get(sentence.key)
                  if (!doc) return null
                  return (
                    <li key={sentence.key} className="gi-question__row">
                      <Link href={`${servicesHref}/${doc.id}`}>
                        <strong>{sentence.ending ? sentenceText(sentence) : 'Nedovršeno'}</strong>
                        <span>
                          {sentence.title || 'Odgovor još nije upisan'}
                          {doc._status === 'draft' && <em>Neobjavljeno</em>}
                        </span>
                      </Link>
                      <MoveButtons
                        collection="services"
                        name={sentence.button || 'Nedovršeno'}
                        item={{ id: doc.id, key: doc._order }}
                        previous={movable(byId.get(own[i - 1]?.key))}
                        next={movable(byId.get(own[i + 1]?.key))}
                      />
                    </li>
                  )
                })}
              </ul>
              <Link
                href={`${servicesHref}/create?pocetak=${subject.id}`}
                className="gi-question__add"
              >
                + Dodaj rečenicu
              </Link>
            </section>
          )
        })}

        {unfinished.length > 0 && (
          <section className="gi-question">
            <header>
              <h2>Nedovršeno</h2>
            </header>
            <ul>
              {unfinished.map((doc) => (
                <li key={doc.id} className="gi-question__row">
                  <Link href={`${servicesHref}/${doc.id}`}>
                    <strong>{doc.title || doc.button || 'Prazna rečenica'}</strong>
                    <span>Nije odabrano što posjetitelj ima, pa se ne vidi na stranici</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="gi-question">
          <header>
            <h2>{home.other?.button}</h2>
          </header>
          <ul>
            <li className="gi-question__row">
              <HomeTabLink tab={OTHER_TAB}>
                <strong>{home.other?.title}</strong>
                <span>Zajednički odgovor; zadnji gumb kod svakog izbora</span>
              </HomeTabLink>
            </li>
          </ul>
        </section>
      </div>
    </Gutter>
  )
}
