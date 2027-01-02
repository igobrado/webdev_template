import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Answer } from '@/components/home/Answer'
import { InquiryForm } from '@/components/home/InquiryForm'
import { Person } from '@/components/home/Person'
import { SentenceBuilder } from '@/components/home/SentenceBuilder'
import { SentenceProvider } from '@/components/home/SentenceContext'
import { ServiceList } from '@/components/home/ServiceList'
import { Testimonials } from '@/components/home/Testimonials'
import { JsonLd } from '@/components/JsonLd'
import { isLocale } from '@/i18n/config'
import { href } from '@/i18n/routes'
import { businessData } from '@/lib/business'
import { SERVICE_PARAM } from '@/lib/preview'
import {
  getHome,
  getServiceLinks,
  getServices,
  getSiteSettings,
  getTestimonials,
  isEditing,
} from '@/lib/queries'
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
  const [home, content, settings, testimonials, serviceLinks, query, editing] = await Promise.all([
    getHome(locale),
    getServices(locale),
    getSiteSettings(locale),
    getTestimonials(locale),
    getServiceLinks(),
    searchParams,
    isEditing(),
  ])
  const sentences = buildSentences({ home, ...content })
  const service = query[SERVICE_PARAM]

  // prazna baza (prije `make seed`) nema od čega složiti stranicu
  if (sentences.length === 0) {
    return <h1 className="wrap py-section text-h1">{settings.siteName || SITE_NAME}</h1>
  }

  return (
    <SentenceProvider
      sentences={sentences}
      initialKey={typeof service === 'string' ? service : undefined}
    >
      <JsonLd data={{ '@context': 'https://schema.org', ...businessData(settings) }} />
      <div id="vrh">
        <SentenceBuilder texts={home.hero} subjects={content.subjects} editing={editing} />
        <Answer texts={home.answer} />
      </div>
      <ServiceList
        heading={home.services?.heading}
        editing={editing}
        pages={Object.fromEntries(
          serviceLinks.map(({ id, slug }) => [id, href(locale, 'service', { slug: slug[locale] })]),
        )}
      />
      <Person texts={home.person} editing={editing} />
      <Testimonials heading={home.testimonials?.heading} items={testimonials} editing={editing} />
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
