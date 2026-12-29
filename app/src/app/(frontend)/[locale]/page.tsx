import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Answer } from '@/components/home/Answer'
import { InquiryForm } from '@/components/home/InquiryForm'
import { SentenceBuilder } from '@/components/home/SentenceBuilder'
import { SentenceProvider } from '@/components/home/SentenceContext'
import { ServiceList } from '@/components/home/ServiceList'
import { Picture } from '@/components/Picture'
import { isLocale } from '@/i18n/config'
import { SERVICE_PARAM } from '@/lib/preview'
import { getHome, getServices, getSiteSettings } from '@/lib/queries'
import { buildSentences } from '@/lib/sentences'
import { buildMetadata } from '@/lib/seo'
import { SITE_NAME } from '@/lib/site'
import { sendInquiry } from './actions'

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [home, settings] = await Promise.all([getHome(locale), getSiteSettings(locale)])
  const siteName = settings.siteName || SITE_NAME
  return buildMetadata({
    locale,
    key: 'home',
    siteName,
    title: settings.seo?.title || siteName,
    description: settings.seo?.description,
    image: settings.seo?.image ?? home.person?.photo,
  })
}

const renderTime = () => Date.now()

export default async function HomePage({ params, searchParams }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [home, content, settings, query] = await Promise.all([
    getHome(locale),
    getServices(locale),
    getSiteSettings(locale),
    searchParams,
  ])
  const sentences = buildSentences({ home, ...content })
  const service = query[SERVICE_PARAM]
  const { person } = home

  // prazna baza (prije `make seed`) nema od čega složiti stranicu
  if (sentences.length === 0) {
    return <h1 className="wrap py-section text-h1">{settings.siteName || SITE_NAME}</h1>
  }

  return (
    <SentenceProvider
      sentences={sentences}
      initialKey={typeof service === 'string' ? service : undefined}
    >
      <div id="vrh">
        <SentenceBuilder texts={home.hero} subjects={content.subjects} />
        <Answer texts={home.answer} />
      </div>
      <ServiceList heading={home.services?.heading} />
      <section id="tko" className="bg-surface">
        <div className="wrap flex flex-wrap items-end gap-x-16 gap-y-8 pb-section">
          {person?.photo && (
            <div className="flex-[1.7_1_min(460px,100%)]">
              <Picture
                media={person.photo}
                sizes="(max-width: 900px) 100vw, 800px"
                aspect="8/5"
                className="rounded-panel"
              />
            </div>
          )}
          <div className="flex-[1_1_min(320px,100%)]">
            <h2 className="mb-3.5 text-h2">{person?.heading}</h2>
            <p className="max-w-prose whitespace-pre-line">{person?.text}</p>
          </div>
        </div>
      </section>
      <InquiryForm
        locale={locale}
        texts={home.inquiry ?? {}}
        phone={settings.phone}
        startedAt={renderTime()}
        action={sendInquiry}
      />
    </SentenceProvider>
  )
}
