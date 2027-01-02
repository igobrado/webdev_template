import type { Payload } from 'payload'

import { isOwnerUser } from '@/access'
import { cms } from '@/cms.config'

/** Broj novih upita; null ako ih nema ili ih korisnik ne smije vidjeti. */
export const countNewInquiries = async (payload: Payload, user: unknown): Promise<number | null> =>
  cms.inbox && isOwnerUser(user)
    ? (await payload.count({ collection: 'inquiries', where: { status: { equals: 'new' } } }))
        .totalDocs
    : null
