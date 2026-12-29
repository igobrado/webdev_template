import type { Metadata } from 'next'
import { headers } from 'next/headers'

import '@/styles/globals.css'

import { NotFoundMessage } from '@/components/NotFoundMessage'
import { SiteShell } from '@/components/SiteShell'
import { localeFromPath } from '@/i18n/routes'
import { getInterface } from '@/lib/queries'

export const dynamic = 'force-dynamic'

const currentLocale = async () => localeFromPath((await headers()).get('x-pathname') ?? '/')

export async function generateMetadata(): Promise<Metadata> {
  const { notFound } = await getInterface(await currentLocale())
  return { title: notFound?.title }
}

// 404 za URL-ove koji ne odgovaraju nijednoj ruti; Next ovdje preskače layout.
export default async function GlobalNotFound() {
  const locale = await currentLocale()
  return (
    <SiteShell locale={locale}>
      <NotFoundMessage locale={locale} />
    </SiteShell>
  )
}
