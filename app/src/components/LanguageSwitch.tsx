'use client'

import type { Dictionary } from '@/i18n'
import { locales, type Locale } from '@/i18n/config'
import { alternatePaths } from '@/i18n/routes'
import { useCurrentRoute } from '@/i18n/useCurrentRoute'

type Props = {
  locale: Locale
  labels: Dictionary['language']
  /** slugovi stranica i usluga po jeziku */
  slugs: Record<'page' | 'service', Record<Locale, string>[]>
  className?: string
}

// Obični <a>, ne <Link>: promjena jezika mora ponovno renderirati root layout (<html lang>, izbornik).
export function LanguageSwitch({ locale, labels, slugs, className }: Props) {
  const route = useCurrentRoute()
  const slug =
    route?.key === 'page' || route?.key === 'service'
      ? slugs[route.key].find((s) => s[locale] === route.params.slug)
      : undefined
  const paths =
    route && slug
      ? alternatePaths(route.key, { hr: { slug: slug.hr }, en: { slug: slug.en } })
      : alternatePaths(route?.key === 'stories' ? 'stories' : 'home')

  return locales
    .filter((l) => l !== locale)
    .map((l) => (
      <a key={l} href={paths[l]} hrefLang={l} lang={l} className={className}>
        {labels[l]}
      </a>
    ))
}
