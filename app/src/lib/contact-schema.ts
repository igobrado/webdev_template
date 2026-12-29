import { z } from 'zod'

import type { Dictionary } from '@/i18n'

/** Provjera kontakt forme; poruke su iz rječnika trenutnog jezika. */
export const contactSchema = ({ contact: { errors: e } }: Dictionary) =>
  z.object({
    name: z.string().trim().min(2, e.name).max(120, e.name),
    email: z.string().trim().pipe(z.email(e.email)),
    message: z.string().trim().min(10, e.message).max(4000, e.message),
    consent: z.literal('on', e.consent),
  })

export const CONTACT_FIELDS = ['name', 'email', 'message', 'consent'] as const
export type ContactField = (typeof CONTACT_FIELDS)[number]

export type ContactState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fieldErrors?: Partial<Record<ContactField, string>>
  /** upisane vrijednosti, vraćaju se u formu nakon greške */
  values?: Partial<Record<ContactField, string>>
}
