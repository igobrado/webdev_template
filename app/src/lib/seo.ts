import type { Metadata } from 'next'

import { relativeUrl } from '@/components/Picture'
import { defaultLocale, locales, ogLocale, type Locale } from '@/i18n/config'
import { alternatePaths, type RouteKey, type RouteParams } from '@/i18n/routes'
import type { Media } from '@/payload-types'
import { absoluteUrl } from './site'

type Args = {
  locale: Locale
  key: RouteKey
  /** ime iz Podataka o firmi */
  siteName: string
  /** parametri rute po jeziku (slug je lokaliziran) */
  params?: Partial<Record<Locale, RouteParams>>
  title: string
  description?: string | null
  image?: Media | number | null
}

/** Metapodaci svake stranice: canonical, hreflang, Open Graph. */
export function buildMetadata({
  locale,
  key,
  siteName,
  params,
  title,
  description,
  image,
}: Args): Metadata {
  const paths = alternatePaths(key, params)
  const canonical = absoluteUrl(paths[locale])
  const url = image && typeof image === 'object' ? (image.sizes?.og?.url ?? image.url) : null

  return {
    title: { absolute: title.includes(siteName) ? title : `${title} · ${siteName}` },
    description: description ?? undefined,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(paths[l])])),
        'x-default': absoluteUrl(paths[defaultLocale]),
      },
    },
    openGraph: {
      type: 'website',
      siteName,
      locale: ogLocale[locale],
      url: canonical,
      title,
      description: description ?? undefined,
      ...(url && { images: [{ url: absoluteUrl(relativeUrl(url)), width: 1200, height: 630 }] }),
    },
    twitter: { card: url ? 'summary_large_image' : 'summary' },
  }
}
