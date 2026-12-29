'use server'

import { headers } from 'next/headers'

import { defaultLocale, isLocale } from '@/i18n/config'
import {
  CONTACT_FIELDS,
  contactSchema,
  type ContactField,
  type ContactState,
} from '@/lib/contact-schema'
import { notifyOwner } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'
import { getHome, getInterface, getServices } from '@/lib/queries'
import { rateLimit } from '@/lib/rate-limit'
import { buildSentences, sentenceText } from '@/lib/sentences'

const MIN_FILL_MS = 2000

// Iza Caddyja je zadnja adresa u X-Forwarded-For ona koju je dodao Caddy; ranije može upisati klijent.
const clientIp = async (): Promise<string> =>
  (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'

/** Obrada upita s početne. Radi i bez JavaScripta (useActionState). */
export async function sendInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const text = (name: string) => String(formData.get(name) ?? '')
  const rawLocale = text('locale')
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale

  // popunjena zamka: odgovor izgleda kao uspjeh, ništa se ne sprema
  if (text('website').trim()) return { status: 'success' }

  const [home, content, { errors = {} }] = await Promise.all([
    getHome(locale),
    getServices(locale),
    getInterface(locale),
  ])
  // iz forme dolazi samo ključ; tekst rečenice je uvijek naš
  const sentence = buildSentences({ home, ...content }).find((s) => s.key === text('sentence'))

  const values = Object.fromEntries(CONTACT_FIELDS.map((f) => [f, text(f)]))
  const parsed = contactSchema(errors, Boolean(sentence)).safeParse(values)
  if (!parsed.success) {
    const fieldErrors: ContactState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0]) as ContactField] ??= issue.message
    }
    return { status: 'error', message: errors.fix ?? '', fieldErrors, values }
  }

  const startedAt = Number(text('startedAt'))
  if (!startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: 'error', message: errors.tooFast ?? '', values }
  }
  if (!rateLimit(`contact:${await clientIp()}`)) {
    return { status: 'error', message: errors.rateLimit ?? '', values }
  }

  try {
    const payload = await getPayloadClient()
    const inquiry = await payload.create({
      collection: 'inquiries',
      data: {
        ...parsed.data,
        sentence: sentence && sentenceText(sentence),
        locale,
        status: 'new',
      },
    })
    await notifyOwner(payload, inquiry)
    return { status: 'success' }
  } catch (err) {
    console.error('Spremanje upita nije uspjelo', err)
    return { status: 'error', message: errors.generic ?? '', values }
  }
}
