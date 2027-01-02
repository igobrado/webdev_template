'use client'

import { editable } from '@/cms/protocol'
import { editableAnswer } from '@/lib/edit'
import { SERVICE_PARAM } from '@/lib/preview'
import { endingText } from '@/lib/sentences'
import { AddItem, ItemTools } from '@/cms/page/EditControls'
import { useSentence } from './SentenceContext'

type Props = {
  heading?: string | null
  /** adresa stranice usluge po ključu rečenice */
  pages: Record<string, string>
  editing?: boolean
}

/**
 * Usluge složene po onome što posjetitelj ima. Nastavak slaže rečenicu na vrhu (bez JavaScripta kroz
 * poveznicu), a naziv vodi na stranicu usluge.
 */
export function ServiceList({ heading, pages, editing }: Props) {
  const { sentences, pick } = useSentence()
  const services = sentences.filter((s) => !s.isOther)
  const groups = [...new Set(services.map((s) => s.subjectId))].map((id) =>
    services.filter((s) => s.subjectId === id),
  )

  return (
    <section id="usluge" className="bg-surface text-ink">
      <div className="wrap py-section">
        <h2 className="mb-10 text-h2" {...editable('home', 'services.heading')}>
          {heading}
        </h2>
        {groups.map((group) => {
          const [{ subjectId, start, word }] = group
          return (
            <div
              key={subjectId}
              className="grid gap-x-14 gap-y-2 border-t-2 border-ink pt-4 pb-7 last:pb-0 md:grid-cols-[1fr_2fr] md:pb-10"
            >
              <h3 className="pt-2 text-group leading-[1.2] tracking-[-0.01em]">
                <span {...editable('home', 'hero.start')}>{start}</span>{' '}
                <span {...editable(`subjects/${subjectId}`, 'word')}>{word}</span>
              </h3>
              <div>
                <ul className="divide-y divide-line">
                  {group.map((s, i) => (
                    <li
                      key={s.key}
                      className={`group/item relative grid items-center gap-x-8 py-3 md:min-h-14 md:grid-cols-2 md:py-2 ${editing ? 'md:pr-40' : ''}`}
                    >
                      <a
                        href={`?${SERVICE_PARAM}=${s.key}#vrh`}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey) return
                          event.preventDefault()
                          pick(s.key)
                          document.getElementById('vrh')?.scrollIntoView()
                          document.getElementById('recenica')?.focus({ preventScroll: true })
                        }}
                        className="py-1 font-semibold underline-offset-4 hover:underline"
                      >
                        {/* čitači čuju cijelu rečenicu, i izvan skupine */}
                        <span className="sr-only">
                          {start} {word}
                          {/^[,;:–]/.exec(s.ending)?.[0]}{' '}
                        </span>
                        {endingText(s)}
                      </a>
                      {pages[s.key] ? (
                        <a
                          href={pages[s.key]}
                          className="justify-self-start py-1 text-muted underline underline-offset-4 hover:text-ink"
                          {...editableAnswer(s, 'title')}
                        >
                          {s.title}
                        </a>
                      ) : (
                        <span className="py-1 text-muted" {...editableAnswer(s, 'title')}>
                          {s.title}
                        </span>
                      )}
                      {editing && (
                        <ItemTools
                          doc={`services/${s.key}`}
                          name={s.title}
                          isFirst={i === 0}
                          isLast={i === group.length - 1}
                        />
                      )}
                    </li>
                  ))}
                </ul>
                {editing && <AddItem to={`services/${subjectId}`}>Dodaj rečenicu</AddItem>}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
