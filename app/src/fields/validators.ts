import type { PayloadRequest } from 'payload'

import { defaultLocale } from '@/i18n/config'

// Lokalizirana polja su obavezna samo u zadanom jeziku (HR). Prazan EN pada na HR (`fallback: true`),
// pa se stranica može objaviti prije prijevoda.
export const requiredInDefaultLocale = (
  value: unknown,
  { req }: { req: PayloadRequest },
): true | string => {
  if (req.locale && req.locale !== defaultLocale) return true
  const empty =
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  return empty ? 'Ovo polje je obvezno / This field is required' : true
}
