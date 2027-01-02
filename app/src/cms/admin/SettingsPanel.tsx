'use client'

import Link from 'next/link'
import { useEffect, useRef, type MouseEvent } from 'react'

import { cms } from '@/cms.config'
import type { Locale } from '@/i18n/config'
import { fieldOf, read, type Change, type Content } from './content'
import { HistoryPanel } from './HistoryPanel'
import type { SettingField } from '../config'
import { UsersPanel } from './UsersPanel'

const OTHER = [
  { key: 'povijest', title: 'Povijest', hint: 'Vratite stariju verziju stranice' },
  { key: 'korisnici', title: 'Korisnici', hint: 'Računi, lozinka i odjava' },
  { key: 'obrasci', title: 'Svi obrasci', hint: 'Za ono što se rijetko mijenja' },
]
const SECTIONS = [...cms.settings, ...OTHER]

type Props = {
  content: Content
  locale: Locale
  /** otvoreni dio; na mobitelu se bez njega vidi samo popis */
  section: string | null
  /** polje na koje vodi „Sljedeće” */
  focus: string | null
  onSection: (key: string | null) => void
  onEdit: (change: Change, turn: number) => void
  onRestore: (changes: Change[]) => void
  onLeave: (event: MouseEvent, href: string) => void
}

export function SettingsPanel(props: Props) {
  const { content, locale, section, focus, onSection, onEdit, onRestore, onLeave } = props
  const turn = useRef(0)
  const active = SECTIONS.find(({ key }) => key === section) ?? SECTIONS[0]
  const fields = 'fields' in active ? (active.fields as SettingField[]) : []

  useEffect(() => {
    if (!focus) return
    const field = document.getElementById(`postavka-${focus}`)
    field?.focus()
    field?.scrollIntoView({ block: 'center' })
  }, [focus])

  return (
    <div className={`cms-panes ${section ? 'cms-panes--open' : ''}`}>
      <nav aria-label="Dijelovi postavki" className="cms-panes__list">
        {SECTIONS.map(({ key, title, hint }) => (
          <button
            key={key}
            type="button"
            aria-current={key === active.key ? 'true' : undefined}
            onClick={() => onSection(key)}
          >
            <strong>{title}</strong>
            <span>{hint}</span>
          </button>
        ))}
      </nav>
      <section className="cms-panes__main" aria-labelledby="cms-settings">
        <button
          type="button"
          className="cms-action cms-panes__back"
          onClick={() => onSection(null)}
        >
          Natrag
        </button>
        <h1 id="cms-settings">{active.title}</h1>
        <p className="cms-panes__hint">{active.hint}</p>
        {fields.map(({ target, label, help, placeholder, lines, type = 'text' }) => {
          const [doc, path] = target.split(':')
          const isTranslated = fieldOf(content, doc, path)?.localized
          const common = {
            id: `postavka-${target}`,
            value: String(read(content.draft[doc], path, locale) ?? ''),
            placeholder,
            'aria-describedby': help ? `pomoc-${target}` : undefined,
            onFocus: () => void (turn.current += 1),
            onChange: ({ target: input }: { target: { value: string } }) =>
              onEdit(
                // prazan e-mail nije ispravna adresa, a prazno polje jest
                { locale, doc, path, value: isTranslated ? input.value : input.value || null },
                turn.current,
              ),
          }
          return (
            <div key={target} className="cms-field">
              <label htmlFor={common.id}>
                {label}
                {isTranslated && locale !== 'hr' && ' (engleski)'}
              </label>
              {lines ? <textarea rows={3} {...common} /> : <input type={type} {...common} />}
              {help && <small id={`pomoc-${target}`}>{help}</small>}
            </div>
          )
        })}
        {active.key === 'povijest' && <HistoryPanel content={content} onRestore={onRestore} />}
        {active.key === 'korisnici' && <UsersPanel onLeave={onLeave} />}
        {active.key === 'obrasci' && (
          <ul className="cms-rows">
            {cms.forms.map(({ href, label, hint }) => (
              <li key={href}>
                <Link href={href} onClick={(event) => onLeave(event, href)}>
                  <strong>{label}</strong>
                  <span>{hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
