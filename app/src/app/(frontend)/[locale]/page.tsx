import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { Picture } from '@/components/Picture'
import { isLocale } from '@/i18n/config'
import { getHome, getSiteSettings } from '@/lib/queries'
import { buildMetadata } from '@/lib/seo'
import { SITE_NAME } from '@/lib/site'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [home, settings] = await Promise.all([getHome(locale), getSiteSettings(locale)])
  return buildMetadata({
    locale,
    key: 'home',
    title: SITE_NAME,
    description: settings.seo?.description || home.intro,
    image: settings.seo?.image ?? home.image,
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const home = await getHome(locale)

  return (
    <>
      <section className="wrap grid items-center gap-x-12 gap-y-8 py-section md:grid-cols-2">
        <div className="grid gap-5">
          <h1 className="text-h1">{home.heading || SITE_NAME}</h1>
          {home.intro && <p className="text-lead text-muted">{home.intro}</p>}
        </div>
        <Picture media={home.image} sizes="(max-width: 768px) 100vw, 600px" aspect="4/3" priority />
      </section>
      <Blocks layout={home.layout} locale={locale} />
    </>
  )
}
