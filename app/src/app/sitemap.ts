import type { MetadataRoute } from 'next'

import { locales, type Locale } from '@/i18n/config'
import { alternatePaths } from '@/i18n/routes'
import { getPageLinks } from '@/lib/queries'
import { absoluteUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

const entries = (paths: Record<Locale, string>, lastModified?: string): MetadataRoute.Sitemap => {
  const languages = Object.fromEntries(locales.map((l) => [l, absoluteUrl(paths[l])]))
  return locales.map((l) => ({ url: languages[l], lastModified, alternates: { languages } }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getPageLinks()
  return [
    ...entries(alternatePaths('home')),
    ...entries(alternatePaths('contact')),
    ...pages.flatMap(({ slug, updatedAt }) =>
      entries(alternatePaths('page', { hr: { slug: slug.hr }, en: { slug: slug.en } }), updatedAt),
    ),
  ]
}
