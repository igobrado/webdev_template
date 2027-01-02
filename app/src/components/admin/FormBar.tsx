import type { ServerProps } from 'payload'

import { countNewInquiries } from './inquiries'
import { Bar } from './Bar'

/** Ista traka iznad Payloadovih ekrana (obrasci, popisi, upiti). */
export async function FormBar({
  payload,
  user,
  collectionSlug,
}: ServerProps & { collectionSlug?: string }) {
  if (!user) return null
  return (
    <Bar
      active={collectionSlug === 'inquiries' ? 'inquiries' : 'settings'}
      newInquiries={await countNewInquiries(payload, user)}
    />
  )
}
