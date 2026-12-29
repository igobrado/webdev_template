import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import '@/styles/globals.css'

import { SiteShell } from '@/components/SiteShell'
import { localeFromPath } from '@/i18n/routes'
import { SITE_NAME, siteUrl } from '@/lib/site'

// Stranice se renderiraju na zahtjev (build ne smije trebati bazu); podaci se cacheiraju u lib/queries.ts.
export const dynamic = 'force-dynamic'

// funkcija, ne objekt: SITE_URL se čita pri zahtjevu
export function generateMetadata(): Metadata {
  return { metadataBase: new URL(siteUrl()), title: SITE_NAME }
}

// Root layout nije u segmentu [locale] da bi Next mogao na serveru renderirati 404.
// Jezik dolazi iz javnog puta koji proxy.ts prosljeđuje u headeru x-pathname.
export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const locale = localeFromPath((await headers()).get('x-pathname') ?? '/')
  return <SiteShell locale={locale}>{children}</SiteShell>
}
