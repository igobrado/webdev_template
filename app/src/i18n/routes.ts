import { defaultLocale, locales, type Locale } from './config'

// Jedina tablica istine za URL-ove. Javni URL-ovi su lokalizirani, a interno postoji jedan skup ruta pod
// app/(frontend)/[locale]/. Redoslijed je bitan: `page` hvata sve preostalo, pa mora biti zadnji.
export const routeKeys = ['home', 'stories', 'service', 'page'] as const
export type RouteKey = (typeof routeKeys)[number]

type RouteDef = { public: Record<Locale, string>; internal: string }

const ROUTES: Record<RouteKey, RouteDef> = {
  home: { public: { hr: '/', en: '/en' }, internal: '' },
  stories: { public: { hr: '/price-s-terena', en: '/en/stories' }, internal: '/stories' },
  service: {
    public: { hr: '/usluge/[slug]', en: '/en/services/[slug]' },
    internal: '/services/[slug]',
  },
  page: { public: { hr: '/[slug]', en: '/en/[slug]' }, internal: '/[slug]' },
}

export type RouteParams = { slug?: string }

const fill = (pattern: string, params: RouteParams = {}): string =>
  pattern.replace('[slug]', encodeURIComponent(params.slug ?? ''))

/** Javni URL na zadanom jeziku, npr. href('en', 'page', { slug: 'about' }) → "/en/about". */
export const href = (locale: Locale, key: RouteKey, params?: RouteParams): string =>
  fill(ROUTES[key].public[locale], params)

/** Dijelovi početne na koje vode izbornik i gumbi; isti su na svim jezicima. */
export type HomeSection = 'vrh' | 'usluge' | 'tko' | 'iskustva' | 'upit'

export const homeSection = (locale: Locale, section: HomeSection): string =>
  `${href(locale, 'home')}#${section}`

/** Slugovi koje stranica iz CMS-a ne smije uzeti jer su već rute aplikacije. */
export const isReservedSlug = (slug: string): boolean =>
  ['admin', 'api', 'media', ...locales].includes(slug) ||
  routeKeys.some((key) =>
    [...Object.values(ROUTES[key].public), ROUTES[key].internal].some(
      (path) => path.split('/').pop() === slug,
    ),
  )

export type ResolvedRoute = {
  locale: Locale
  key: RouteKey
  params: RouteParams
  /** interna ruta na koju se javni URL prepisuje, npr. "/hr/o-nama" */
  internalPath: string
}

const matchers = routeKeys.flatMap((key) =>
  locales.map((locale) => ({
    key,
    locale,
    regex: new RegExp(`^${ROUTES[key].public[locale].replace('[slug]', '([^/]+)')}$`),
  })),
)

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value // neispravan % niz u adresi: neće odgovarati nijednoj stranici
  }
}

/** Prepoznaje javni URL; null ako ne odgovara nijednoj ruti. */
export function resolvePublicPath(pathname: string): ResolvedRoute | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  for (const { key, locale, regex } of matchers) {
    const match = regex.exec(clean)
    if (!match) continue
    const params: RouteParams = match[1] ? { slug: decode(match[1]) } : {}
    return {
      locale,
      key,
      params,
      internalPath: `/${locale}${fill(ROUTES[key].internal, params)}`,
    }
  }
  return null
}

/** Kao resolvePublicPath, ali prepoznaje i interni put nakon rewritea (npr. "/hr/o-nama"). */
export function resolvePath(pathname: string): ResolvedRoute | null {
  const [, first, ...rest] = pathname.split('/')
  if (first !== defaultLocale) return resolvePublicPath(pathname)
  // interni putovi jednaki su engleskima
  const en = resolvePublicPath(['/en', ...rest].join('/'))
  return en && { ...en, locale: defaultLocale, internalPath: pathname }
}

/** Jezik iz javnog URL-a (zadani jezik nema prefiks). */
export const localeFromPath = (pathname: string): Locale =>
  locales.find(
    (l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)),
  ) ?? defaultLocale

/** Ista stranica na svim jezicima (prebacivač jezika i hreflang). */
export const alternatePaths = (
  key: RouteKey,
  params: Partial<Record<Locale, RouteParams>> = {},
): Record<Locale, string> => ({
  hr: href('hr', key, params.hr),
  en: href('en', key, params.en),
})
