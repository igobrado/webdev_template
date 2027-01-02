'use client'

import { AddItem, ChoiceEditor } from '@/cms/page/EditControls'
import { editable } from '@/cms/protocol'
import { editableAnswer } from '@/lib/edit'
import type { Home, Subject } from '@/payload-types'
import { Drawing } from './Drawing'
import { useSentence } from './SentenceContext'

type ChoiceProps = { label: string; edit?: object; pressed: boolean; onPick: () => void }

const Choice = ({ label, edit, pressed, onPick }: ChoiceProps) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onPick}
    className="min-h-12 cursor-pointer rounded-control bg-chip px-5 py-2 text-left font-medium transition-colors hover:bg-chip-hover aria-pressed:bg-accent aria-pressed:text-ink"
  >
    <span {...edit}>{label}</span>
  </button>
)

type GroupProps = { label?: string | null; edit: object; id: string; children: React.ReactNode }

const Choices = ({ label, edit, id, children }: GroupProps) => (
  <div role="group" aria-labelledby={id}>
    <p id={id} className="mb-2 font-semibold" {...edit}>
      {label}
    </p>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)

type Props = { texts: Home['hero']; subjects: Subject[]; editing?: boolean }

/** Prvi ekran: velika rečenica, gumbi kojima se slaže i skica koja je prati. */
export function SentenceBuilder({ texts, subjects, editing }: Props) {
  const { sentences, current, picked, pick } = useSentence()
  const firstOf = (id: number) => sentences.find((s) => s.subjectId === id)

  return (
    <section className="wrap grid items-center gap-x-14 gap-y-6 pt-5 pb-8 lg:grid-cols-[7fr_5fr] lg:pt-8 lg:pb-14">
      <div className="grid gap-6">
        <div>
          <p className="mb-4 text-lead font-medium">
            <span {...editable('home', 'hero.intro')}>{texts?.intro}</span>{' '}
            {picked ? (
              <span {...editable('home', 'hero.hintAfter')}>{texts?.hintAfter}</span>
            ) : (
              <span {...editable('home', 'hero.hintBefore')}>{texts?.hintBefore}</span>
            )}
          </p>
          {/* visina za najdulju rečenicu: gumbi ispod ne skaču kad se promijeni */}
          <h1
            id="recenica"
            tabIndex={-1}
            className="min-h-[2.24em] text-display leading-[1.12] tracking-[-0.03em] outline-none [box-shadow:none] lg:min-h-[3.36em]"
          >
            <span {...editable('home', 'hero.start')}>{current.start}</span>{' '}
            <span
              {...editable(`subjects/${current.subjectId}`, 'word')}
              className="rounded-word bg-accent box-decoration-clone px-[0.14em] pb-[0.03em] text-ink"
            >
              {current.word}
            </span>
            <span {...editableAnswer(current, 'ending', { shape: 'ending' })}>
              {current.ending}
            </span>
            .
          </h1>
        </div>
        <Choices
          id="sto-imate"
          label={texts?.subjectLabel}
          edit={editable('home', 'hero.subjectLabel')}
        >
          {subjects.map((subject) => {
            const first = firstOf(subject.id)
            return (
              first && (
                <Choice
                  key={subject.id}
                  label={subject.label ?? ''}
                  edit={editable(`subjects/${subject.id}`, 'label')}
                  pressed={current.subjectId === subject.id}
                  onPick={() => pick(first.key)}
                />
              )
            )
          })}
        </Choices>
        <Choices
          id="u-cemu-je-stvar"
          label={texts?.situationLabel}
          edit={editable('home', 'hero.situationLabel')}
        >
          {sentences
            .filter((s) => s.subjectId === current.subjectId)
            .map((s) => (
              <Choice
                key={s.key}
                label={s.button}
                // tekst ostalih gumba nastaje iz rečenice
                edit={s.isOther ? editable('home', 'other.button') : undefined}
                pressed={s.key === current.key}
                onPick={() => pick(s.key)}
              />
            ))}
          {editing && <AddItem to={`services/${current.subjectId}`}>Dodaj</AddItem>}
        </Choices>
      </div>
      <div className="max-w-[520px] lg:max-w-none">
        {editing && !current.isOther ? (
          <ChoiceEditor target={`services/${current.key}:drawing`} label="Promijeni skicu">
            <Drawing name={current.drawing} />
          </ChoiceEditor>
        ) : (
          <Drawing name={current.drawing} />
        )}
        {(texts?.drawingNote || editing) && (
          <p className="mt-2 text-note" {...editable('home', 'hero.drawingNote')}>
            {texts?.drawingNote}
          </p>
        )}
      </div>
    </section>
  )
}
