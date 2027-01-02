'use client'

import { useActionState, useEffect, useRef } from 'react'

import type { Locale } from '@/i18n/config'
import { editable } from '@/cms/protocol'
import type { ContactState } from '@/lib/contact-schema'
import { telHref } from '@/lib/phone'
import { sentenceText } from '@/lib/sentences'
import type { Home } from '@/payload-types'
import { Button } from '../Button'
import { Field, fieldAria, inputCls } from '../FormField'
import { useSentence } from './SentenceContext'

type Props = {
  locale: Locale
  texts: NonNullable<Home['inquiry']>
  phone?: string | null
  /** vrijeme renderiranja; prebrzo slanje je znak bota */
  startedAt: number
  action: (prev: ContactState, formData: FormData) => Promise<ContactState>
}

/** Upit na dnu početne: odabrana rečenica postaje naslov i prvi red upita. */
export function InquiryForm({ locale, texts, phone, startedAt, action }: Props) {
  const { current, picked } = useSentence()
  const [state, formAction, pending] = useActionState(action, { status: 'idle' })
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const moment = picked ? 'After' : 'Before'
  const errors = state.fieldErrors ?? {}
  const values = state.values ?? {}

  // fokus prati rezultat: prvo neispravno polje ili poruka o uspjehu
  useEffect(() => {
    if (state.status === 'error')
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    if (state.status === 'success') successRef.current?.focus()
  }, [state])

  return (
    <section id="upit" className="wrap grid gap-x-14 gap-y-10 py-section md:grid-cols-2">
      <div>
        {picked ? (
          <h2 className="text-h2">{sentenceText(current)}</h2>
        ) : (
          <h2 className="text-h2" {...editable('home', 'inquiry.headingBefore')}>
            {texts.headingBefore}
          </h2>
        )}
        <p className="mt-5 max-w-[28em] text-lead">
          <span {...editable('home', `inquiry.note${moment}`, { lines: true })}>
            {texts[`note${moment}`]}
          </span>{' '}
          <a
            href="#vrh"
            className="underline underline-offset-4"
            {...editable('home', `inquiry.link${moment}`)}
          >
            {texts[`link${moment}`]}
          </a>
        </p>
        {phone && (
          <p className="mt-7 text-lead">
            <span {...editable('home', 'inquiry.phoneLead')}>{texts.phoneLead}</span>
            <br />
            <a
              href={telHref(phone)}
              className="font-semibold underline underline-offset-4"
              {...editable('site-settings', 'phone')}
            >
              {phone}
            </a>
          </p>
        )}
      </div>

      {state.status === 'success' ? (
        <div
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="grid content-start gap-3 rounded-photo bg-surface text-ink p-[clamp(24px,3vw,40px)]"
        >
          <h3 className="text-h3">{texts.successTitle}</h3>
          <p>{texts.successText}</p>
        </div>
      ) : (
        <form ref={formRef} action={formAction} noValidate className="grid gap-5">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="startedAt" value={startedAt} />
          <input type="hidden" name="sentence" value={picked ? current.key : ''} />
          {state.message && (
            <p role="alert" className="font-semibold text-error">
              {state.message}
            </p>
          )}
          <Field
            id="f-contact"
            name="contact"
            label={texts.contactLabel ?? ''}
            edit={editable('home', 'inquiry.contactLabel')}
            error={errors.contact}
          >
            <input
              id="f-contact"
              name="contact"
              required
              autoComplete="email"
              defaultValue={values.contact}
              className={inputCls}
              {...fieldAria('contact', errors.contact)}
            />
          </Field>
          <Field
            id="f-place"
            name="place"
            label={texts.placeLabel ?? ''}
            edit={editable('home', 'inquiry.placeLabel')}
          >
            <input id="f-place" name="place" defaultValue={values.place} className={inputCls} />
          </Field>
          <Field
            id="f-message"
            name="message"
            label={texts[`messageLabel${moment}`] ?? ''}
            edit={editable('home', `inquiry.messageLabel${moment}`)}
            error={errors.message}
          >
            <textarea
              id="f-message"
              name="message"
              required={!picked}
              rows={3}
              defaultValue={values.message}
              className={inputCls}
              {...fieldAria('message', errors.message)}
            />
          </Field>
          {/* zamka za botove: ljudi je ne vide ni ne dohvaćaju tipkovnicom */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label htmlFor="f-website">Website</label>
            <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <Button type="submit" disabled={pending} className="justify-self-start">
            {pending ? (
              texts.sending
            ) : (
              <span {...editable('home', 'inquiry.submit')}>{texts.submit}</span>
            )}
          </Button>
          <p className="text-note" {...editable('home', 'inquiry.note', { lines: true })}>
            {texts.note}
          </p>
        </form>
      )}
    </section>
  )
}
