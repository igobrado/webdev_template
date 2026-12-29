import type { SiteSetting } from '@/payload-types'
import { absoluteUrl, SITE_NAME, siteUrl } from './site'

/** "Sisak, Petrinja" → ["Sisak", "Petrinja"] */
export const places = (settings: SiteSetting): string[] =>
  (settings.business?.areas ?? '')
    .split(',')
    .map((place) => place.trim())
    .filter(Boolean)

/** Firma kako je razumiju tražilice. Ispisuje se samo ono što je u CMS-u stvarno upisano. */
export function businessData(settings: SiteSetting) {
  const { street, postalCode, city, profileUrl } = settings.business ?? {}
  const areas = places(settings)
  return {
    '@type': 'LocalBusiness',
    '@id': `${siteUrl()}/#firma`,
    name: settings.siteName || SITE_NAME,
    url: siteUrl(),
    logo: absoluteUrl('/logo.svg'),
    description: settings.seo?.description || undefined,
    telephone: settings.phone || undefined,
    email: settings.contactEmail || undefined,
    ...(street &&
      city && {
        address: {
          '@type': 'PostalAddress',
          streetAddress: street,
          postalCode: postalCode || undefined,
          addressLocality: city,
          addressCountry: 'HR',
        },
      }),
    ...(areas.length > 0 && { areaServed: areas }),
    ...(profileUrl && { sameAs: [profileUrl] }),
  }
}
