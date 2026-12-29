import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

export const CONTENT_TAG = 'payload'

// Invalidira sav cacheirani sadržaj (tag `payload`, vidi docs/ARCHITECTURE.md).
// Izvan Next zahtjeva (npr. `payload run` seed) next/cache baca iznimku; tada nema što invalidirati.
export function revalidateContent(): void {
  try {
    revalidateTag(CONTENT_TAG, { expire: 0 })
  } catch {
    // nema Next konteksta (CLI/seed)
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook & GlobalAfterChangeHook = ({
  doc,
  req,
}) => {
  if (!req.context?.disableRevalidate) revalidateContent()
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context?.disableRevalidate) revalidateContent()
  return doc
}
