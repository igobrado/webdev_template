import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContactForm } from '@/components/ContactForm'
import { getDictionary } from '@/i18n'
import { isLocale } from '@/i18n/config'
import { buildMetadata } from '@/lib/seo'
import { sendInquiry } from './actions'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, intro } = getDictionary(locale).contact
  return buildMetadata({ locale, key: 'contact', title, description: intro })
}

const renderTime = () => Date.now()

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale).contact

  return (
    <section className="wrap grid gap-x-12 gap-y-8 py-section md:grid-cols-2">
      <div className="grid content-start gap-5">
        <h1 className="text-h1">{dict.title}</h1>
        <p className="text-lead text-muted">{dict.intro}</p>
      </div>
      <ContactForm locale={locale} dict={dict} startedAt={renderTime()} action={sendInquiry} />
    </section>
  )
}
