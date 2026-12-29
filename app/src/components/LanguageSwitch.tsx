'use client'

import type { Dictionary } from '@/i18n'
import { locales, type Locale } from '@/i18n/config'
import { alternatePaths } from '@/i18n/routes'
import { useCurrentRoute } from '@/i18n/useCurrentRoute'

type Props = {
  locale: Locale
  labels: Dictionary['language']
  /** slugovi stranica po jeziku */
  slugs: Record<Locale, string>[]
}

// Obični <a>, ne <Link>: promjena jezika mora ponovno renderirati root layout (<html lang>, izbornik).
export function LanguageSwitch({ locale, labels, slugs }: Props) {
  const route = useCurrentRoute()
  const slug =
    route?.key === 'page' ? slugs.find((s) => s[locale] === route.params.slug) : undefined
  const paths = slug
    ? alternatePaths('page', { hr: { slug: slug.hr }, en: { slug: slug.en } })
    : alternatePaths(route && route.key !== 'page' ? route.key : 'home')

  return (
    <nav aria-label={labels.label} className="flex gap-4 text-small">
      {locales.map((l) =>
        l === locale ? (
          <span key={l} aria-current="true" className="py-1 text-muted">
            {labels[l]}
          </span>
        ) : (
          <a key={l} href={paths[l]} hrefLang={l} lang={l} className="py-1 hover:text-accent">
            {labels[l]}
          </a>
        ),
      )}
    </nav>
  )
}
