import type { Payload } from 'payload'

import { isOwnerUser } from '@/access'

/** Broj novih upita; null ako ih korisnik ne smije vidjeti. */
export const countNewInquiries = async (payload: Payload, user: unknown): Promise<number | null> =>
  isOwnerUser(user)
    ? (await payload.count({ collection: 'inquiries', where: { status: { equals: 'new' } } }))
        .totalDocs
    : null
