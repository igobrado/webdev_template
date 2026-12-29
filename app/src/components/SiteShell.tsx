import Link from 'next/link'
import type { ReactNode } from 'react'

import { getDictionary } from '@/i18n'
import { htmlLang, type Locale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import { getPageLinks, getSiteSettings } from '@/lib/queries'
import { SITE_NAME } from '@/lib/site'
import { LanguageSwitch } from './LanguageSwitch'

const linkCls = 'py-1 hover:text-accent'

/** Cijeli dokument oko sadržaja: <html>, zaglavlje i podnožje. Koriste ga layout i global-not-found. */
export async function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dict = getDictionary(locale)
  const [settings, pages] = await Promise.all([getSiteSettings(locale), getPageLinks()])

  return (
    <html lang={htmlLang[locale]}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-page"
        >
          {dict.skip}
        </a>
        <header className="border-b border-line">
          <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-2 py-4">
            <Link href={href(locale, 'home')} className="mr-auto py-1 text-h3">
              {SITE_NAME}
            </Link>
            <nav aria-label={dict.nav.label} className="flex flex-wrap gap-x-6 gap-y-1">
              {pages
                .filter((p) => p.showInNav)
                .map((p) => (
                  <Link
                    key={p.slug.hr}
                    href={href(locale, 'page', { slug: p.slug[locale] })}
                    className={linkCls}
                  >
                    {p.title[locale]}
                  </Link>
                ))}
              <Link href={href(locale, 'contact')} className={linkCls}>
                {dict.nav.contact}
              </Link>
            </nav>
            <LanguageSwitch
              locale={locale}
              labels={dict.language}
              slugs={pages.map((p) => p.slug)}
            />
          </div>
        </header>
        <main id="main" className="grow">
          {children}
        </main>
        <footer className="border-t border-line bg-paper">
          <div className="wrap flex flex-wrap gap-x-8 gap-y-2 py-8 text-small">
            <span className="mr-auto py-1 text-muted">
              © {new Date().getFullYear()} {SITE_NAME}. {dict.footer.rights}
            </span>
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className={linkCls}>
                {settings.contactEmail}
              </a>
            )}
            {settings.phone && (
              <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className={linkCls}>
                {settings.phone}
              </a>
            )}
          </div>
        </footer>
      </body>
    </html>
  )
}
