import Link from 'next/link'
import type { ReactNode } from 'react'

import { getDictionary } from '@/i18n'
import { htmlLang, type Locale } from '@/i18n/config'
import { homeSection, href } from '@/i18n/routes'
import { editable } from '@/cms/protocol'
import { telHref } from '@/lib/phone'
import {
  getInterface,
  getPageLinks,
  getServiceLinks,
  getSiteSettings,
  getStories,
  isPreview,
} from '@/lib/queries'
import { archivo } from '@/styles/font'
import { LanguageSwitch } from './LanguageSwitch'
import { PreviewTools } from './PreviewTools'

const navLink = 'py-2 underline-offset-4 hover:underline'
const footerLink = 'py-1 underline underline-offset-4'
const barLink =
  'flex min-h-13 flex-1 items-center justify-center rounded-control px-3 font-semibold ring-3 ring-page'

/** Cijeli dokument oko sadržaja: <html>, zaglavlje i podnožje. Koriste ga layout i global-not-found. */
export async function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dict = getDictionary(locale)
  const [settings, { nav }, pages, services, stories, preview] = await Promise.all([
    getSiteSettings(locale),
    getInterface(locale),
    getPageLinks(),
    getServiceLinks(),
    getStories(locale),
    isPreview(),
  ])
  const pageLink = (page: (typeof pages)[number], className: string) => (
    <Link
      key={page.slug.hr}
      href={href(locale, 'page', { slug: page.slug[locale] })}
      className={className}
    >
      {page.title[locale]}
    </Link>
  )

  return (
    <html lang={htmlLang[locale]} className={archivo.variable}>
      <body>
        {preview && <PreviewTools />}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:px-4 focus:py-3 focus:text-ink"
        >
          {nav?.skip}
        </a>
        <header className="wrap flex flex-wrap items-center gap-x-7 gap-y-2 py-6">
          <Link href={href(locale, 'home')} className="mr-auto block py-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- vektorski logo, nema što optimizirati */}
            <img
              src="/logo-svijetli.svg"
              alt={settings.siteName ?? ''}
              width={1071}
              height={194}
              className="h-[clamp(34px,3.4vw,46px)] w-auto"
            />
          </Link>
          <nav
            aria-label={dict.nav}
            className="flex flex-wrap gap-x-6 font-medium max-md:order-last max-md:basis-full"
          >
            <a
              href={homeSection(locale, 'usluge')}
              className={navLink}
              {...editable('interface', 'nav.services')}
            >
              {nav?.services}
            </a>
            <a
              href={homeSection(locale, 'tko')}
              className={navLink}
              {...editable('interface', 'nav.person')}
            >
              {nav?.person}
            </a>
            {stories.length > 0 && (
              <Link
                href={href(locale, 'stories')}
                className={navLink}
                {...editable('interface', 'nav.stories')}
              >
                {nav?.stories}
              </Link>
            )}
            <a
              href={homeSection(locale, 'upit')}
              className={navLink}
              {...editable('interface', 'nav.inquiry')}
            >
              {nav?.inquiry}
            </a>
            {pages.filter((p) => p.showInNav).map((p) => pageLink(p, navLink))}
          </nav>
          {settings.phone && (
            <a
              href={telHref(settings.phone)}
              className="inline-flex min-h-12 items-center rounded-control bg-accent px-5 font-semibold text-ink transition-colors hover:bg-accent-hover"
            >
              <span {...editable('interface', 'nav.call')}>{nav?.call}</span>
            </a>
          )}
        </header>
        <main id="main" className="grow">
          {children}
        </main>
        <footer className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-2 pt-3 pb-9 text-note">
          <span {...editable('site-settings', 'footer')}>{settings.footer}</span>
          <nav aria-label={dict.footerNav} className="flex flex-wrap gap-x-6 gap-y-1">
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className={footerLink}>
                {settings.contactEmail}
              </a>
            )}
            {pages.filter((p) => p.showInFooter).map((p) => pageLink(p, footerLink))}
            <LanguageSwitch
              locale={locale}
              labels={dict.language}
              slugs={{ page: pages.map((p) => p.slug), service: services.map((s) => s.slug) }}
              className={footerLink}
            />
          </nav>
        </footer>
        <nav
          aria-label={dict.quickContact}
          className="sticky bottom-0 z-10 flex gap-2 px-3 py-2.5 md:hidden"
        >
          {settings.phone && (
            <a href={telHref(settings.phone)} className={`${barLink} bg-accent text-ink`}>
              <span {...editable('interface', 'nav.call')}>{nav?.call}</span>
            </a>
          )}
          <a
            href={homeSection(locale, 'upit')}
            className={`${barLink} ${settings.phone ? 'bg-surface text-ink' : 'bg-accent text-ink'}`}
          >
            <span {...editable('interface', 'nav.write')}>{nav?.write}</span>
          </a>
        </nav>
      </body>
    </html>
  )
}
