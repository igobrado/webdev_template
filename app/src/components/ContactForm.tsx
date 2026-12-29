'use client'

import { useActionState, useEffect, useRef } from 'react'

import type { Dictionary } from '@/i18n'
import type { Locale } from '@/i18n/config'
import type { ContactState } from '@/lib/contact-schema'
import { Button } from './Button'
import { Field, FieldError, fieldAria, inputCls } from './FormField'

type Props = {
  locale: Locale
  dict: Dictionary['contact']
  /** vrijeme renderiranja; prebrzo slanje je znak bota */
  startedAt: number
  action: (prev: ContactState, formData: FormData) => Promise<ContactState>
}

export function ContactForm({ locale, dict, startedAt, action }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: 'idle' })
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const errors = state.fieldErrors ?? {}
  const values = state.values ?? {}

  // fokus prati rezultat: prvo neispravno polje ili poruka o uspjehu
  useEffect(() => {
    if (state.status === 'error')
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    if (state.status === 'success') successRef.current?.focus()
  }, [state])

  if (state.status === 'success') {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="grid gap-2 bg-paper p-6">
        <h2 className="text-h3">{dict.successTitle}</h2>
        <p>{dict.successText}</p>
      </div>
    )
  }

  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {state.message && (
        <p role="alert" className="text-error">
          {state.message}
        </p>
      )}
      <Field id="f-name" name="name" label={dict.name} error={errors.name}>
        <input
          id="f-name"
          name="name"
          required
          autoComplete="name"
          defaultValue={values.name}
          className={inputCls}
          {...fieldAria('name', errors.name)}
        />
      </Field>
      <Field id="f-email" name="email" label={dict.email} error={errors.email}>
        <input
          id="f-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={values.email}
          className={inputCls}
          {...fieldAria('email', errors.email)}
        />
      </Field>
      <Field id="f-message" name="message" label={dict.message} error={errors.message}>
        <textarea
          id="f-message"
          name="message"
          required
          rows={6}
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
      <div className="grid gap-1.5">
        <label className="flex items-start gap-3 text-small">
          <input
            name="consent"
            type="checkbox"
            required
            defaultChecked={values.consent === 'on'}
            className="mt-0.5 size-5 shrink-0 accent-accent"
            {...fieldAria('consent', errors.consent)}
          />
          {dict.consent}
        </label>
        <FieldError name="consent" error={errors.consent} />
      </div>
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? dict.sending : dict.submit}
      </Button>
    </form>
  )
}
