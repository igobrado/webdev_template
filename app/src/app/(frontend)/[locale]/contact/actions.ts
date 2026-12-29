'use server'

import { headers } from 'next/headers'

import { getDictionary } from '@/i18n'
import { defaultLocale, isLocale } from '@/i18n/config'
import {
  CONTACT_FIELDS,
  contactSchema,
  type ContactField,
  type ContactState,
} from '@/lib/contact-schema'
import { notifyOwner } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'
import { rateLimit } from '@/lib/rate-limit'

const MIN_FILL_MS = 2000

// Iza Caddyja je zadnja adresa u X-Forwarded-For ona koju je dodao Caddy; ranije može upisati klijent.
const clientIp = async (): Promise<string> =>
  (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'

/** Obrada kontakt forme. Radi i bez JavaScripta (useActionState). */
export async function sendInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const text = (name: string) => String(formData.get(name) ?? '')
  const rawLocale = text('locale')
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const dict = getDictionary(locale)
  const { errors } = dict.contact

  // popunjena zamka: odgovor izgleda kao uspjeh, ništa se ne sprema
  if (text('website').trim()) return { status: 'success' }

  const values = Object.fromEntries(CONTACT_FIELDS.map((f) => [f, text(f)]))
  const parsed = contactSchema(dict).safeParse(values)
  if (!parsed.success) {
    const fieldErrors: ContactState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0]) as ContactField] ??= issue.message
    }
    return { status: 'error', message: errors.fix, fieldErrors, values }
  }

  const startedAt = Number(text('startedAt'))
  if (!startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: 'error', message: errors.tooFast, values }
  }
  if (!rateLimit(`contact:${await clientIp()}`)) {
    return { status: 'error', message: errors.rateLimit, values }
  }

  try {
    const payload = await getPayloadClient()
    const { name, email, message } = parsed.data
    const inquiry = await payload.create({
      collection: 'inquiries',
      data: { name, email, message, locale, status: 'new' },
    })
    await notifyOwner(payload, inquiry)
    return { status: 'success' }
  } catch (err) {
    console.error('Spremanje upita nije uspjelo', err)
    return { status: 'error', message: errors.generic, values }
  }
}
