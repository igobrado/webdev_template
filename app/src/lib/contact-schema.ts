import { z } from 'zod'

import type { Interface } from '@/payload-types'

export type FormErrors = NonNullable<Interface['errors']>

const isPhone = (value: string): boolean =>
  /^[+\d][\d\s()/.-]*$/.test(value) && value.replace(/\D/g, '').length >= 6

export const isEmail = (value: string): boolean => z.email().safeParse(value).success

/** Provjera upita; poruke su iz CMS-a. Uz odabranu rečenicu poruka nije obavezna. */
export const contactSchema = (errors: FormErrors, hasSentence: boolean) => {
  const contact = errors.contact ?? ''
  const message = errors.message ?? ''
  return z.object({
    contact: z
      .string()
      .trim()
      .max(200, contact)
      .refine((value) => isPhone(value) || isEmail(value), contact),
    place: z
      .string()
      .trim()
      .transform((value) => value.slice(0, 300)),
    message: z
      .string()
      .trim()
      .min(hasSentence ? 0 : 10, message)
      .max(4000, message),
  })
}

export const CONTACT_FIELDS = ['contact', 'place', 'message'] as const
export type ContactField = (typeof CONTACT_FIELDS)[number]

export type ContactState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fieldErrors?: Partial<Record<ContactField, string>>
  /** upisane vrijednosti, vraćaju se u formu nakon greške */
  values?: Partial<Record<ContactField, string>>
}
